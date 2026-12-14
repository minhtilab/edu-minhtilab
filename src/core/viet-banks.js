// Top 26 Official Napas247 VietQR Banks for Vietnamese Teachers & Parents
export const VIET_BANKS = [
  { code: 'VCB', bin: '970436', name: 'Vietcombank' },
  { code: 'VBA', bin: '970405', name: 'Agribank' },
  { code: 'BIDV', bin: '970418', name: 'BIDV' },
  { code: 'ICB', bin: '970415', name: 'VietinBank' },
  { code: 'MB', bin: '970422', name: 'MB Bank' },
  { code: 'TCB', bin: '970407', name: 'Techcombank' },
  { code: 'ACB', bin: '970416', name: 'ACB' },
  { code: 'VPB', bin: '970432', name: 'VPBank' },
  { code: 'TPB', bin: '970423', name: 'TPBank' },
  { code: 'STB', bin: '970403', name: 'Sacombank' },
  { code: 'LPB', bin: '970449', name: 'LPBank' },
  { code: 'HDB', bin: '970437', name: 'HDBank' },
  { code: 'VIB', bin: '970441', name: 'VIB' },
  { code: 'SHB', bin: '970443', name: 'SHB' },
  { code: 'MSB', bin: '970426', name: 'MSB' },
  { code: 'OCB', bin: '970448', name: 'OCB' },
  { code: 'SEAB', bin: '970440', name: 'SeABank' },
  { code: 'EIB', bin: '970431', name: 'Eximbank' },
  { code: 'NAB', bin: '970428', name: 'Nam A Bank' },
  { code: 'BAB', bin: '970409', name: 'Bac A Bank' },
  { code: 'PVCB', bin: '970412', name: 'PVcomBank' },
  { code: 'ABB', bin: '970425', name: 'ABBank' },
  { code: 'VIETBANK', bin: '970433', name: 'VietBank' },
  { code: 'VCCB', bin: '970454', name: 'BVBank (Bản Việt)' },
  { code: 'CAKE', bin: '546034', name: 'CAKE by VPBank' },
  { code: 'TIMO', bin: '963388', name: 'Timo Digital Bank' },
];

export function findVietBank(codeOrBin) {
  const key = String(codeOrBin || '').trim().toUpperCase();
  return (
    VIET_BANKS.find((b) => b.code === key || b.bin === key) || VIET_BANKS[0]
  );
}
