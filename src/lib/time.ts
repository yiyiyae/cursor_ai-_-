import dayjs from 'dayjs'

export function nowIso() {
  return new Date().toISOString()
}

export function fmt(dtIso?: string) {
  if (!dtIso) return '-'
  return dayjs(dtIso).format('YYYY-MM-DD HH:mm')
}

