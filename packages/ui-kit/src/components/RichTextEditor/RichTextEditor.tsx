import { RichTextEditor as MantineRichTextEditor } from '@mantine/tiptap'
import { useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import clsx from 'clsx'
import { useId } from 'react'
import classes from './RichTextEditor.module.css'

export type Props = {
  label: string
  labelClassName?: string
  /** Names each toolbar button for assistive technology and its tooltip. */
  controlLabels: {
    bold: string
    italic: string
    underline: string
    strike: string
    bulletList: string
    orderedList: string
  }
  /** HTML; an editor holding nothing reports an empty string. */
  value: string
  onChange: (value: string) => void
}

export const RichTextEditor = ({
  label,
  labelClassName,
  controlLabels,
  value,
  onChange,
}: Props) => {
  const labelId = useId()
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        blockquote: false,
        code: false,
        codeBlock: false,
        heading: false,
        horizontalRule: false,
        link: false,
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': labelId,
      },
    },
    onUpdate: ({ editor: updated }) => onChange(updated.isEmpty ? '' : updated.getHTML()),
  })

  return (
    <div className={classes.field}>
      <span id={labelId} className={clsx(classes.label, labelClassName)}>
        {label}
      </span>
      <MantineRichTextEditor
        editor={editor}
        labels={{
          boldControlLabel: controlLabels.bold,
          italicControlLabel: controlLabels.italic,
          underlineControlLabel: controlLabels.underline,
          strikeControlLabel: controlLabels.strike,
          bulletListControlLabel: controlLabels.bulletList,
          orderedListControlLabel: controlLabels.orderedList,
        }}
        classNames={{
          root: classes.root,
          toolbar: classes.toolbar,
          controlsGroup: classes.controlsGroup,
          control: classes.control,
          content: classes.content,
        }}
      >
        <MantineRichTextEditor.Toolbar>
          <MantineRichTextEditor.ControlsGroup>
            <MantineRichTextEditor.Bold />
            <MantineRichTextEditor.Italic />
            <MantineRichTextEditor.Underline />
            <MantineRichTextEditor.Strikethrough />
          </MantineRichTextEditor.ControlsGroup>
          <MantineRichTextEditor.ControlsGroup>
            <MantineRichTextEditor.BulletList />
            <MantineRichTextEditor.OrderedList />
          </MantineRichTextEditor.ControlsGroup>
        </MantineRichTextEditor.Toolbar>
        <MantineRichTextEditor.Content />
      </MantineRichTextEditor>
    </div>
  )
}
