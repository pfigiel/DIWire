import { IconX } from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'
import { IconButton, QuantityStepper } from '@diwire/ui-kit'
import type { PointElement } from '@/projects/api/project-query'
import { ElementIcon } from '../ElementIcon'
import classes from './ElementTile.module.css'

type Props = {
  element: PointElement
  /** Whether the tile may go; a box keeps at least one fitting, and the point itself is deleted instead. */
  removable: boolean
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
}

/** One kind of fitting in a box, with how many of it the box holds. */
export const ElementTile = ({ element, removable, onQuantityChange, onRemove }: Props) => {
  const { t } = useTranslation()
  const name = t(`electrical.elements.${element.kind}`)

  return (
    <div data-surface className={classes.root}>
      {removable ? (
        <IconButton
          label={t('electrical.box.remove', { element: name })}
          tone="danger"
          className={classes.remove}
          onClick={onRemove}
        >
          <IconX aria-hidden />
        </IconButton>
      ) : null}
      <ElementIcon kind={element.kind} className={classes.icon} />
      <span className={classes.name}>{name}</span>
      <QuantityStepper
        fewerLabel={t('electrical.box.fewer', { element: name })}
        moreLabel={t('electrical.box.more', { element: name })}
        value={element.quantity}
        onChange={onQuantityChange}
      />
    </div>
  )
}
