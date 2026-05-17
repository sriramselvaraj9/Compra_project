export default function JSONViewer({ layout }) {
  const jsonString = JSON.stringify(layout, null, 2)

  return (
    <div className="json-viewer">
      <pre>{jsonString}</pre>
    </div>
  )
}
