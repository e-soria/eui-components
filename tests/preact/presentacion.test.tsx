import { Inbox, Star } from 'lucide-preact'
import { describe, expect, test } from 'vitest'
import { Avatar } from '../../registry/preact/avatar/Avatar'
import { Badge } from '../../registry/preact/badges/Badge'
import { Card, CardDescription, CardHeader, CardTitle } from '../../registry/preact/cards/Card'
import { Alert } from '../../registry/preact/feedback/Alert'
import { EmptyStateActions } from '../../registry/preact/feedback/EmptyStateActions'
import { EmptyStateMessage } from '../../registry/preact/feedback/EmptyStateMessage'
import { FormErrorAlert } from '../../registry/preact/feedback/FormErrorAlert'
import { HighlightMessage } from '../../registry/preact/feedback/HighlightMessage'
import { LoadingSpinner } from '../../registry/preact/feedback/LoadingSpinner'
import { PageEmptyStateMessage } from '../../registry/preact/feedback/PageEmptyStateMessage'
import { Panel } from '../../registry/preact/panels/Panel'
import { Separator } from '../../registry/preact/separator/Separator'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '../../registry/preact/tables/Table'
import { expectNoA11yViolations, renderSSR } from './helpers'

const table = () => (
  <Table>
    <TableCaption>Servidores</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead scope="col">Nombre</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow>
        <TableCell>Hetzner</TableCell>
      </TableRow>
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableCell>Total</TableCell>
      </TableRow>
    </TableFooter>
  </Table>
)

// Un caso por componente exportado: el JSX mínimo válido y el data-slot que debe aparecer.
const CASES: Array<[string, () => any, string]> = [
  ['Card', () => <Card>Contenido</Card>, 'card'],
  ['CardHeader', () => <CardHeader>Cabecera</CardHeader>, 'card-header'],
  ['CardTitle', () => <CardTitle>Título</CardTitle>, 'card-title'],
  ['CardDescription', () => <CardDescription>Texto</CardDescription>, 'card-description'],
  ['Panel', () => <Panel title="Cuenta">Fila</Panel>, 'panel'],
  ['Table', table, 'table'],
  ['Table (contenedor)', table, 'table-container'],
  ['TableHeader', table, 'table-header'],
  ['TableBody', table, 'table-body'],
  ['TableFooter', table, 'table-footer'],
  ['TableRow', table, 'table-row'],
  ['TableHead', table, 'table-head'],
  ['TableCell', table, 'table-cell'],
  ['TableCaption', table, 'table-caption'],
  ['Separator', () => <Separator />, 'separator'],
  ['Avatar', () => <Avatar name="Ana María López" tone="blue" />, 'avatar'],
  ['Badge', () => <Badge label="Activo" icon={Star} tone="green" />, 'badge'],
  ['Alert', () => <Alert variant="error" title="Falló" description="Reintenta" />, 'alert'],
  ['EmptyStateActions', () => <EmptyStateActions>Acciones</EmptyStateActions>, 'empty-state-actions'],
  [
    'EmptyStateMessage',
    () => <EmptyStateMessage icon={Inbox} title="Sin datos" description="Nada aún" />,
    'empty-state-message',
  ],
  ['FormErrorAlert', () => <FormErrorAlert message="Error" />, 'form-error-alert'],
  [
    'HighlightMessage',
    () => <HighlightMessage icon={Star} titleHead="Lección" title="Dato" description="Texto" />,
    'highlight-message',
  ],
  ['LoadingSpinner', () => <LoadingSpinner />, 'loading-spinner'],
  [
    'PageEmptyStateMessage',
    () => <PageEmptyStateMessage icon={Inbox} title="Vacío" description="Nada" />,
    'page-empty-state-message',
  ],
]

describe.each(CASES)('%s', (_name, make, slot) => {
  test('SSR sin style y con data-slot', () => expect(renderSSR(make())).toContain(`data-slot="${slot}"`))
  test('axe', () => expectNoA11yViolations(make()))
})

test('Separator: role, aria-orientation y data-orientation', () => {
  const html = renderSSR(<Separator orientation="vertical" />)
  expect(html).toContain('role="separator"')
  expect(html).toContain('aria-orientation="vertical"')
  expect(html).toContain('data-orientation="vertical"')
})

test('Avatar: iniciales de la primera y la última palabra', () => {
  expect(renderSSR(<Avatar name="Ana María López" />)).toContain('>AL<')
  expect(renderSSR(<Avatar firstName="ana" lastName="ruiz" />)).toContain('>AR<')
})

test('Alert: roles por variante', () => {
  expect(renderSSR(<Alert variant="error" title="x" />)).toContain('role="alert"')
  expect(renderSSR(<Alert variant="success" title="x" />)).toContain('role="status"')
  expect(renderSSR(<Alert title="x" />)).not.toContain('role=')
})

test('FormErrorAlert: sin mensaje no pinta nada', () => {
  expect(renderSSR(<FormErrorAlert message={null} />)).toBe('')
})

test('CardTitle: nivel del heading', () => {
  expect(renderSSR(<CardTitle level={3}>T</CardTitle>)).toMatch(/^<h3/)
})
