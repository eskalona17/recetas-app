import fs from 'fs';
import { classifyMessage } from './classifier.js';

const urlRegex = /(https?:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be|facebook\.com|fb\.watch)[^\s"']+)/gi;

export function extractText(telegramText) {
  if (!telegramText) return '';
  if (typeof telegramText === 'string') return telegramText;
  if (Array.isArray(telegramText)) {
    return telegramText
      .map(item => (typeof item === 'string' ? item : item.text || ''))
      .join('');
  }
  return String(telegramText);
}

export function parseTelegramJson(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Archivo no encontrado: ${filePath}`);
  }
  const rawData = fs.readFileSync(filePath, 'utf8');
  const json = JSON.parse(rawData);
  return json.messages || [];
}

export function processImport(db, filePath) {
  const messages = parseTelegramJson(filePath);
  let stats = {
    total: messages.length,
    processed: 0,
    skipped: 0,
    recipes_found: 0,
    needs_review: 0,
    not_recipe: 0
  };

  const insertImportStmt = db.prepare(`
    INSERT OR IGNORE INTO imported_messages (message_id, status, classification)
    VALUES (?, ?, ?)
  `);

  const checkImportStmt = db.prepare(`
    SELECT message_id FROM imported_messages WHERE message_id = ?
  `);

  const insertRecipeStmt = db.prepare(`
    INSERT INTO recipes (
      title, short_description, ingredients, steps, estimated_time,
      source_platform, source_url, telegram_message_id, telegram_date,
      review_status, raw_text
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const updateImportRecipeStmt = db.prepare(`
    UPDATE imported_messages SET recipe_id = ?, status = ?, classification = ? WHERE message_id = ?
  `);

  for (const msg of messages) {
    const msgId = msg.id;
    if (!msgId) continue;

    // Verificar si ya fue procesado (importación incremental)
    const existing = checkImportStmt.get(msgId);
    if (existing) {
      stats.skipped++;
      continue;
    }

    const text = extractText(msg.text);
    const urls = text.match(urlRegex) || [];
    const mainUrl = urls.length > 0 ? urls[0] : '';

    const { classification } = classifyMessage(text, mainUrl);

    let status = 'completed';
    let recipeId = null;

    if (classification === 'recipe' || classification === 'needs_review') {
      const platform = mainUrl.includes('youtu') ? 'YouTube' : mainUrl.includes('face') || mainUrl.includes('fb.') ? 'Facebook' : 'Otro';
      const title = text.slice(0, 80).split('\n')[0] || `Receta de Telegram #${msgId}`;
      const reviewStatus = classification === 'recipe' ? 'approved' : 'pending';

      try {
        const info = insertRecipeStmt.run(
          title,
          text.slice(0, 200),
          JSON.stringify([]),
          JSON.stringify([]),
          '',
          platform,
          mainUrl,
          msgId,
          msg.date || '',
          reviewStatus,
          text
        );
        recipeId = info.lastInsertRowid;
        if (classification === 'recipe') stats.recipes_found++;
        else stats.needs_review++;
      } catch (err) {
        // Posible duplicado por telegram_message_id
        console.error(`Error insertando receta para msg ${msgId}:`, err.message);
      }
    } else {
      stats.not_recipe++;
    }

    insertImportStmt.run(msgId, status, classification);
    if (recipeId) {
      updateImportRecipeStmt.run(recipeId, status, classification, msgId);
    }

    stats.processed++;
  }

  return stats;
}
