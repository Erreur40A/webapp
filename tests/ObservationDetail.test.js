import { mount } from '@vue/test-utils'
import ObservationDetail from '../src/components/ObservationDetail.vue'

// Mock de vue-router
const mockPush = jest.fn()
jest.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockPush
  })
}))

// Mock de fetch global
global.fetch = jest.fn()

describe('ObservationDetail', () => {
  let wrapper

  const mockObservation = {
    id: 1,
    description: 'Une belle observation',
    chemin: '/uploads/photos/photo123.jpg'
  }

  beforeEach(() => {
    jest.clearAllMocks()
    fetch.mockClear()
  })

  it('affiche les informations de l\'observation', () => {
    wrapper = mount(ObservationDetail, {
      props: { observation: mockObservation },
      global: {
        stubs: ['router-link']
      }
    })

    expect(wrapper.find('h1').text()).toBe('L\'observation')
    expect(wrapper.find('#descriptionText').text()).toContain('Une belle observation')
  })

  it('affiche l\'image avec le bon chemin', () => {
    wrapper = mount(ObservationDetail, {
      props: { observation: mockObservation },
      global: {
        stubs: ['router-link']
      }
    })

    const img = wrapper.find('img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('/photos/photo123.jpg')
    expect(img.attributes('width')).toBe('240px')
    expect(img.attributes('height')).toBe('240px')
  })

  it('n\'affiche pas l\'image si chemin est absent', () => {
    wrapper = mount(ObservationDetail, {
      props: { observation: { id: 1, description: 'Test' } },
      global: {
        stubs: ['router-link']
      }
    })

    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('met à jour la description quand l\'observation change', async () => {
    wrapper = mount(ObservationDetail, {
      props: { observation: mockObservation },
      global: {
        stubs: ['router-link']
      }
    })

    const textarea = wrapper.find('textarea')
    expect(textarea.element.value).toBe('Une belle observation')

    await wrapper.setProps({
      observation: { ...mockObservation, description: 'Nouvelle description' }
    })

    expect(textarea.element.value).toBe('Nouvelle description')
  })

  it('met à jour l\'observation via l\'API', async () => {
    fetch.mockResolvedValueOnce({ ok: true })

    wrapper = mount(ObservationDetail, {
      props: { observation: mockObservation },
      global: {
        stubs: ['router-link']
      }
    })

    const textarea = wrapper.find('textarea')
    await textarea.setValue('Description modifiée')

    const confirmBtn = wrapper.findAll('button').find(btn => 
      btn.text() === 'Confirmer'
    )
    await confirmBtn.trigger('click')

    expect(fetch).toHaveBeenCalledWith(
      '/api/observations/1',
      expect.objectContaining({
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: 'Description modifiée' })
      })
    )
    expect(mockPush).toHaveBeenCalledWith('/observations')
  })

  it('supprime l\'observation et redirige vers /observations', async () => {
    fetch.mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ id: 2, description: 'Autre observation' }]
      })

    wrapper = mount(ObservationDetail, {
      props: { observation: mockObservation },
      global: {
        stubs: ['router-link']
      }
    })

    const deleteBtn = wrapper.find('.delete')
    await deleteBtn.trigger('click')

    expect(fetch).toHaveBeenNthCalledWith(1, '/api/observations/1', {
      method: 'DELETE'
    })
    expect(fetch).toHaveBeenNthCalledWith(2, '/api/observations')
    expect(mockPush).toHaveBeenCalledWith('/observations')
  })

  it('redirige vers / si aucune observation restante après suppression', async () => {
    fetch.mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => []
      })

    wrapper = mount(ObservationDetail, {
      props: { observation: mockObservation },
      global: {
        stubs: ['router-link']
      }
    })

    const deleteBtn = wrapper.find('.delete')
    await deleteBtn.trigger('click')

    expect(mockPush).toHaveBeenCalledWith('/')
  })

  it('ne fait rien si updateObservation est appelé sans observation', async () => {
    wrapper = mount(ObservationDetail, {
      props: { observation: null },
      global: {
        stubs: ['router-link']
      }
    })

    const confirmBtn = wrapper.findAll('button').find(btn => 
      btn.text() === 'Confirmer'
    )
    await confirmBtn.trigger('click')

    expect(fetch).not.toHaveBeenCalled()
  })

  it('ne fait rien si deleteObservation est appelé sans observation', async () => {
    wrapper = mount(ObservationDetail, {
      props: { observation: null },
      global: {
        stubs: ['router-link']
      }
    })

    const deleteBtn = wrapper.find('.delete')
    await deleteBtn.trigger('click')

    expect(fetch).not.toHaveBeenCalled()
  })

  it('affiche les liens de navigation', () => {
    wrapper = mount(ObservationDetail, {
      props: { observation: mockObservation },
      global: {
        stubs: ['router-link']
      }
    })

    const links = wrapper.findAllComponents({ name: 'router-link' })
    expect(links).toHaveLength(2)
    expect(links[0].props('to')).toBe('/observations')
    expect(links[1].props('to')).toBe('/')
  })
})