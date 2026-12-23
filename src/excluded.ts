/**
 * High-risk exclusion list applied when filtering upstream open-source wordlists
 * and host glossary projections.
 *
 * Two explicit exclusion principles:
 * 1. Common English short words and 2-letter function words that frequently collide
 *    in natural English prose.
 * 2. Code/documentation truncations conventionally written in lowercase.
 *
 * Users may still explicitly re-enable any excluded term in personal or workspace layers.
 */

export const EXCLUDED_COMMON_WORDS: readonly string[] = [
  'ADD', 'ALL', 'AM', 'AN', 'AND', 'ARE', 'ART', 'AS', 'AT', 'BAT', 'BE', 'BIT', 'BOX',
  'BUG', 'BUS', 'BY', 'CAN', 'CAT', 'DAY', 'DO', 'DOT', 'END', 'FIT', 'FIX', 'FOR',
  'GAS', 'GET', 'GO', 'HE', 'HIT', 'HUB', 'IF', 'IN', 'IS', 'IT', 'JOB', 'KEY', 'LAB',
  'LET', 'LOG', 'LOW', 'MAN', 'MAP', 'MAX', 'ME', 'MIN', 'MY', 'NET', 'NEW', 'NO', 'NOT',
  'NOW', 'ODD', 'OF', 'OFF', 'OK', 'OLD', 'ON', 'ONE', 'OR', 'OUT', 'PAD', 'PAY', 'PEN',
  'PER', 'PM', 'POP', 'PRO', 'PUB', 'PUT', 'RAW', 'RED', 'ROW', 'RUN', 'SET', 'SIN', 'SO',
  'SUM', 'TAB', 'TAG', 'TAP', 'TAR', 'TAX', 'TIP', 'TO', 'TOP', 'TRY', 'TWO', 'UK', 'UP',
  'US', 'USE', 'VS', 'WAR', 'WAY', 'WE', 'WEB', 'WIN', 'YES', 'ZIP',
]

export const EXCLUDED_CODE_TRUNCATIONS: readonly string[] = [
  'ADMIN', 'APP', 'BIN', 'BTN', 'CN', 'CTL', 'DEV', 'DOC', 'ENV', 'LEN', 'LIB', 'MOD',
  'OBJ', 'OPS', 'OPT', 'OU', 'REF', 'REG', 'REP', 'REQ', 'RES', 'SEC', 'SIM', 'SRC',
  'STD', 'STR', 'SUB', 'SYS', 'VAL', 'VAR',
]

export const EXCLUDED_ACRONYMS: readonly string[] = [
  ...new Set([...EXCLUDED_COMMON_WORDS, ...EXCLUDED_CODE_TRUNCATIONS]),
].sort((a, b) => a.localeCompare(b, 'en'))

export const EXCLUDED_ACRONYM_KEYS: ReadonlySet<string> = new Set(
  EXCLUDED_ACRONYMS.map(term => term.toLowerCase()),
)
