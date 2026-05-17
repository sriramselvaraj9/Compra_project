export default function WireframePreview({ layout }) {
  if (!layout || !layout.nodes) return <div className="wireframe-preview">Loading...</div>

  const artboardWidth = layout.artboard.width
  const artboardHeight = layout.artboard.height
  const aspectRatio = artboardWidth / artboardHeight

  return (
    <div className="wireframe-preview" style={{ aspectRatio }}>
      <div className="artboard">
        {layout.nodes.map((node) => {
          // Calculate percentage position
          const percentX = (node.x / artboardWidth) * 100
          const percentY = (node.y / artboardHeight) * 100
          const percentWidth = (node.width / artboardWidth) * 100
          const percentHeight = (node.height / artboardHeight) * 100

          let bgColor = '#f0f0f0'
          let borderColor = '#999'

          if (node.type === 'shape') {
            bgColor = node.style?.fill || '#e5e7eb'
            borderColor = node.style?.stroke || '#d1d5db'
          } else if (node.type === 'image') {
            bgColor = 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)'
          } else if (node.type === 'text') {
            bgColor = 'rgba(59, 130, 246, 0.1)'
            borderColor = '#3b82f6'
          }

          return (
            <div
              key={node.id}
              className="layout-node"
              style={{
                left: `${percentX}%`,
                top: `${percentY}%`,
                width: `${percentWidth}%`,
                height: `${percentHeight}%`,
                background: bgColor,
                borderColor: borderColor,
                borderStyle: node.type === 'shape' ? 'dashed' : 'solid',
              }}
              title={`${node.name} (${node.type})`}
            >
              <span className="node-label">{node.name}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const styles = `
.node-label {
  font-size: 0.65rem;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  padding: 0.25rem;
  max-width: 90%;
}
`

if (typeof window !== 'undefined' && !document.querySelector('style[data-wireframe]')) {
  const styleEl = document.createElement('style')
  styleEl.setAttribute('data-wireframe', 'true')
  styleEl.textContent = styles
  document.head.appendChild(styleEl)
}
