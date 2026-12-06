import { useState } from 'react'
import { readFile } from '../utils/csv.js'
import { uploaded, keep } from '../utils/dataSource.js'

export default function DataPanel() {
  const [error, setError] = useState('')

  const upload = async (type, input) => {
    const file = input.files[0]
    input.value = ''
    if (!file) return
    try {
      keep(type, await readFile(file, type))
      window.location.reload()
    } catch (e) {
      setError(`${file.name}: ${e.message}`)
    }
  }

  return (
    <details className="menu data-panel" name="menu">
      <summary>Use your own data</summary>
      <div className="drop">
        {['sales', 'transactions'].map((type) => {
          const rows = uploaded(type)
          return (
            <div className="filters" key={type}>
              <b>{type}: {rows ? `your file (${rows.length} rows)` : 'sample data'}</b>
              <label>Upload CSV{' '}
                <input type="file" accept=".csv" onChange={(e) => upload(type, e.target)} />
              </label>
              <a className="link" href={`/templates/${type}-template.csv`} download>Download template</a>
              {rows && (
                <button className="link" onClick={() => { keep(type, null); window.location.reload() }}>
                  Use sample data
                </button>
              )}
            </div>
          )
        })}
        {error && <p role="alert">{error}</p>}
        <p>Files stay in this browser. Don’t upload sensitive information.</p>
      </div>
    </details>
  )
}