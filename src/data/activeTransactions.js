import { transactions as sample, today as sampleToday } from './transactions.js'
import { uploaded } from '../utils/dataSource.js'

const own = uploaded('transactions')

export const transactions = own ?? sample
// For your own file, "today" means the latest date in it
export const today = own ? own.at(-1).date : sampleToday