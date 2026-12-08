import type { GiftList } from '../lib/types'
import { ConfirmDialog } from './ConfirmDialog'

/** Confirmação de apagar uma lista inteira; `list` nulo mantém a janela fechada. */
export function DeleteListDialog({
  list,
  busy,
  error,
  onConfirm,
  onCancel,
}: {
  list: Pick<GiftList, 'title'> | null
  busy: boolean
  error: string | null
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <ConfirmDialog
      open={list !== null}
      title="Apagar lista"
      confirmLabel="Apagar lista"
      busy={busy}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      “{list?.title}” será apagada com todos os presentes, contribuições e confirmações de presença. O link dos
      convidados deixa de funcionar e não dá para desfazer.
    </ConfirmDialog>
  )
}
