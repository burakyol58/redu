// Yetki kaynağı yalnızca profiles tablosudur; kayıt metadata'sı yetki vermez.
export function roleStatus(user) {
  const request = user.conductor_request ?? user.conductorRequest;
  if (request === 'pending' || (request == null && user.requested === true)) return 'pending';
  if (request === 'rejected') return 'rejected';
  if (user.role === 'conductor') return 'conductor';
  if (user.role === 'chorister') return 'chorister';
  return 'unknown';
}
export const roleLabel = user => ({
  pending: 'Şef adayı · Onay bekliyor',
  rejected: 'Şeflik başvurusu reddedildi',
  conductor: 'Şef',
  chorister: 'Korist',
  unknown: 'Rol belirsiz'
})[roleStatus(user)];
export function loginIssue(user, portal = null) {
  const status = roleStatus(user);
  if (status === 'pending') return 'Şeflik başvurunuz yönetici onayı bekliyor.';
  // Reddedilmiş ve korist rolündeki kullanıcı bilinçli olarak korist girişini seçebilir.
  if (status === 'rejected' && (portal !== 'chorister' || user.role !== 'chorister')) return 'Şeflik başvurunuz reddedildi.';
  if (!['conductor','chorister'].includes(user.role)) return 'Hesabınız için geçerli bir giriş yetkisi bulunamadı.';
  if (portal && user.role !== portal) return 'Bu hesap seçilen giriş türü için yetkili değil.';
  return null;
}
