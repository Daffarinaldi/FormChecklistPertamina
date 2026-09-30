export function formatFormCode(formId) {
  return `RU6-CHK-${String(formId).padStart(3, '0')}`;
}
