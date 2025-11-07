import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SortMenu } from '../components/SortMenu'

describe('SortMenu', () => {
  it('renders sort options', () => {
    const onSortChange = vi.fn()
    render(
      <SortMenu
        sort="number"
        order="asc"
        onSortChange={onSortChange}
        isOpen={true}
        onClose={vi.fn()}
      />
    )

    expect(screen.getByText(/sort by/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/number/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument()
  })

  it('shows current sort selection', () => {
    const onSortChange = vi.fn()
    render(
      <SortMenu
        sort="name"
        order="asc"
        onSortChange={onSortChange}
        isOpen={true}
        onClose={vi.fn()}
      />
    )

    const nameRadio = screen.getByLabelText(/name/i)
    expect(nameRadio).toBeChecked()
  })

  it('calls onSortChange when option is selected', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()
    render(
      <SortMenu
        sort="number"
        order="asc"
        onSortChange={onSortChange}
        isOpen={true}
        onClose={vi.fn()}
      />
    )

    const nameOption = screen.getByLabelText(/name/i)
    await user.click(nameOption)

    expect(onSortChange).toHaveBeenCalledWith('name', 'asc')
  })

  it('calls onClose when clicking close button', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(
      <SortMenu
        sort="number"
        order="asc"
        onSortChange={vi.fn()}
        isOpen={true}
        onClose={onClose}
      />
    )

    const closeButton = screen.getByRole('button', { name: /close/i })
    await user.click(closeButton)
    expect(onClose).toHaveBeenCalled()
  })
})

