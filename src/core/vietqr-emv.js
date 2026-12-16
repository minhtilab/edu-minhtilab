// 100% Client-Side Napas247 EMVCo Merchant-Presented VietQR Payload Builder + CRC16-CCITT
import { findVietBank } from './viet-banks.js';

export function stripAccentsAscii(str = '') {
  return String(str ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

export function sanitizeVietQrMemo(str = '', maxLen = 25) {
  return stripAccentsAscii(str)
    .toUpperCase()
    .replace(/[^A-Z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeBankAccount(str = '') {
  return stripAccentsAscii(str)
    .replace(/[\s.\-_]+/g, '')
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 24);
}

function tlv(tag, val) {
  const s = String(val);
  return `${tag}${String(s.length).padStart(2, '0')}${s}`;
}

// CRC-16/CCITT-FALSE (poly = 0x1021, init = 0xFFFF, xorOut = 0x0000)
export function crc16CcittFalse(asciiStr) {
  let crc = 0xffff;
  for (let i = 0; i < asciiStr.length; i++) {
    crc ^= (asciiStr.charCodeAt(i) & 0xff) << 8;
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function buildVietQrPayload({ bankCode, account, amount = 0, memo = '' }) {
  const bank = findVietBank(bankCode);
  const cleanAccount = sanitizeBankAccount(account);
  const cleanMemo = sanitizeVietQrMemo(memo, 25);
  const intAmount = Math.min(9_999_999_999_999, Math.max(0, Math.round(Number(amount) || 0)));

  if (!cleanAccount || cleanAccount.length < 4) {
    return { ok: false, payload: '', cleanAccount: '', cleanMemo, bank };
  }

  const beneficiary = tlv('00', bank.bin) + tlv('01', cleanAccount);
  const napasMerchant =
    tlv('00', 'A000000727') + tlv('01', beneficiary) + tlv('02', 'QRIBFTTA');

  let body =
    tlv('00', '01') +
    tlv('01', intAmount > 0 ? '12' : '11') +
    tlv('38', napasMerchant) +
    tlv('53', '704');

  if (intAmount > 0) {
    body += tlv('54', String(intAmount));
  }
  body += tlv('58', 'VN');
  if (cleanMemo) {
    body += tlv('62', tlv('08', cleanMemo));
  }

  const withCrcTag = `${body}6304`;
  const payload = `${withCrcTag}${crc16CcittFalse(withCrcTag)}`;
  return { ok: true, payload, cleanAccount, cleanMemo, bank, amount: intAmount };
}
