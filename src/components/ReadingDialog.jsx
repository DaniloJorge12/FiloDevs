import ArticleContent from './ArticleContent.jsx'
import ActionIcon from './ActionIcon.jsx'
import { useEffect, useRef, useState } from 'react'

export default function ReadingDialog({ content, onClose: on_close }) {
  const dialog_ref = useRef(null)
  const [closing, set_closing] = useState(false)

  useEffect(() => {
    const dialog = dialog_ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      className={`reading-dialog${closing ? ' reading-dialog-exit' : ''}`}
      ref={dialog_ref}
      onCancel={(event) => {
        event.preventDefault()
        set_closing(true)
      }}
      onAnimationEnd={(event) => {
        if (closing && event.target === event.currentTarget) on_close()
      }}
      aria-labelledby="reading-title"
    >
      <button className="close-button" type="button" onClick={() => set_closing(true)} aria-label="Fechar">
        <ActionIcon name="close" />
      </button>
      <ArticleContent content={content} heading="h2" titleId="reading-title" />
    </dialog>
  )
}
