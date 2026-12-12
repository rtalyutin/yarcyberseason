export const contactLabels = { telegram: 'Telegram', email: 'Электронная почта' };
export const requestStates = {
  waiting: 'В поиске',
  proposed: 'На согласовании',
  matched: 'В команде',
  full: 'Состав собран',
  withdrawn: 'Отозвано',
};
export const requestKinds = { player: 'Игрок', captain: 'Капитан' };
export const pairStates = {
  pending: 'На согласовании',
  confirmed: 'Согласовано',
  declined: 'Отказ',
  cancelled: 'Отменено',
};
export const reasons = {
  changed_plans: 'Изменились планы',
  mistake: 'Ошибка при подборе',
  other_team: 'Другая команда',
  no_consent: 'Нет согласия',
};
export const blankRequest = () => ({
  team: '',
  nick: '',
  contact: '',
  availability: '',
  role: '',
  places: '1',
  channel: '',
  termsAccepted: false,
  consent: false,
});
export function requestFields(form, kind, contacts) {
  return {
    kind,
    nick: form.nick.trim(),
    role: form.role.trim(),
    availability: form.availability.trim(),
    contact: { type: form.channel || contacts[0], value: form.contact.trim() },
    ...(kind === 'captain' ? { team: form.team.trim(), places: Number(form.places) } : {}),
  };
}
export function checkRequest(form, kind, terms, correction = false) {
  const values = requestFields(form, kind, terms.contacts);
  const errors = {};
  const field = (key, message) => {
    if (!values[key]) errors[key] = message;
    else if (/[@\x00-\x1f\x7f]|\d(?:[ +()\d.-]*\d){9}/u.test(values[key]))
      errors[key] = 'Укажите только игровые сведения. Контакт нужен в отдельном поле.';
  };
  if (kind === 'captain') field('team', 'Укажите название команды.');
  field('nick', kind === 'captain' ? 'Укажите ник капитана.' : 'Укажите игровой ник.');
  if (!terms.contacts.includes(values.contact.type)) errors.channel = 'Выберите доступный способ связи.';
  if (values.contact.type === 'telegram' && !/^@[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(values.contact.value))
    errors.contact = 'Укажите свой Telegram в формате @username.';
  if (values.contact.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contact.value))
    errors.contact = 'Проверьте адрес электронной почты.';
  if (
    kind === 'captain' &&
    (!Number.isSafeInteger(values.places) || values.places < 1 || values.places >= terms.capacity)
  )
    errors.places = 'Укажите от 1 до ' + (terms.capacity - 1) + ' мест.';
  field('availability', 'Укажите, когда удобно играть.');
  field('role', 'Опишите роль или пожелание по игре.');
  if (!correction) {
    if (!form.termsAccepted) errors.termsAccepted = 'Ознакомьтесь с условиями турнира и подбора.';
    if (!form.consent) errors.consent = 'Для подбора необходимо разрешение на обработку данных.';
  }
  return errors;
}
export function requestForm(row) {
  return {
    ...blankRequest(),
    team: row.team || '',
    nick: row.nick,
    contact: row.contact?.value || '',
    channel: row.contact?.type || '',
    role: row.role,
    availability: row.availability,
    places: String(row.places || 1),
  };
}
export function checkedSubmission(form, kind, tournamentId, terms) {
  return {
    ...requestFields(form, kind, terms.contacts),
    tournamentId,
    termsRevision: terms.revision,
    termsAccepted: form.termsAccepted,
    consent: form.consent,
  };
}
