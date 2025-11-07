import { Fragment } from 'react'
import { Dialog, RadioGroup, Transition } from '@headlessui/react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import type { SortOption, OrderOption } from '@/types'

interface SortMenuProps {
  sort: SortOption
  order: OrderOption
  onSortChange: (sort: SortOption, order: OrderOption) => void
  isOpen: boolean
  onClose: () => void
}

export function SortMenu({
  sort,
  order,
  onSortChange,
  isOpen,
  onClose,
}: SortMenuProps) {
  const handleChange = (value: SortOption) => {
    onSortChange(value, order)
  }

  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 shadow-xl transition-all">
                <div className="flex items-center justify-between mb-4">
                  <Dialog.Title className="text-lg font-medium text-gray-900">
                    Sort by
                  </Dialog.Title>
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-500"
                    aria-label="Close sort menu"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <RadioGroup value={sort} onChange={handleChange}>
                  <div className="space-y-2">
                    <RadioGroup.Option value="number">
                      {({ checked }) => (
                        <div
                          className={`flex items-center p-3 rounded-lg cursor-pointer ${
                            checked
                              ? 'bg-primary text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${
                              checked
                                ? 'border-white'
                                : 'border-gray-400'
                            }`}
                          >
                            {checked && (
                              <div className="w-2 h-2 rounded-full bg-white" />
                            )}
                          </div>
                          <RadioGroup.Label>Number</RadioGroup.Label>
                        </div>
                      )}
                    </RadioGroup.Option>
                    <RadioGroup.Option value="name">
                      {({ checked }) => (
                        <div
                          className={`flex items-center p-3 rounded-lg cursor-pointer ${
                            checked
                              ? 'bg-primary text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${
                              checked
                                ? 'border-white'
                                : 'border-gray-400'
                            }`}
                          >
                            {checked && (
                              <div className="w-2 h-2 rounded-full bg-white" />
                            )}
                          </div>
                          <RadioGroup.Label>Name</RadioGroup.Label>
                        </div>
                      )}
                    </RadioGroup.Option>
                  </div>
                </RadioGroup>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

