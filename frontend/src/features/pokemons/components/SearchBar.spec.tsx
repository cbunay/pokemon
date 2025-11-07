import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchBar } from '../components/SearchBar'

describe('SearchBar', () => {
  it('renders search input', () => {
    render(<SearchBar value="" onChange={vi.fn()} />)

    const input = screen.getByPlaceholderText(/search/i)
    expect(input).toBeInTheDocument()
  })

  it('displays current search value', () => {
    render(<SearchBar value="pikachu" onChange={vi.fn()} />)

    const input = screen.getByDisplayValue('pikachu')
    expect(input).toBeInTheDocument()
  })

  it('calls onChange when typing', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<SearchBar value="" onChange={onChange} />)

    const input = screen.getByPlaceholderText(/search/i)
    await user.type(input, 'char')

    expect(onChange).toHaveBeenCalled()
  })

  it('shows clear button when value exists', () => {
    render(<SearchBar value="pikachu" onChange={vi.fn()} />)

    const clearButton = screen.getByRole('button', { name: /clear/i })
    expect(clearButton).toBeInTheDocument()
  })

  it('clears search when clear button is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<SearchBar value="pikachu" onChange={onChange} />)

    const clearButton = screen.getByRole('button', { name: /clear/i })
    await user.click(clearButton)

    expect(onChange).toHaveBeenCalledWith('')
  })
})

