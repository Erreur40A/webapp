import { mount } from '@vue/test-utils'
import ObservationsFormIndex from '../src/components/ObservationsFormIndex.vue'

// Mock de fetch global
globalThis.fetch = jest.fn()

describe('ObservationsFormIndex', () => {
  let wrapper

  beforeEach(() => {
    jest.clearAllMocks()
    fetch.mockClear()
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  it('affiche le formulaire correctement', () => {
    wrapper = mount(ObservationsFormIndex)

    expect(wrapper.find('form').exists()).toBe(true)
    expect(wrapper.find('label[for="description"]').text()).toBe('Description :')
    expect(wrapper.find('#description').exists()).toBe(true)
    expect(wrapper.find('label[for="image"]').text()).toBe('Image :')
    expect(wrapper.find('#image').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').text()).toBe('Ajouter')
  })

  it('met à jour la description avec v-model', async () => {
    wrapper = mount(ObservationsFormIndex)

    const input = wrapper.find('#description')
    await input.setValue('Ma description de test')

    expect(input.element.value).toBe('Ma description de test')
  })

  it('affiche une erreur si aucun fichier n\'est sélectionné', async () => {
    wrapper = mount(ObservationsFormIndex)

    const form = wrapper.find('form')
    await form.trigger('submit')

    expect(wrapper.text()).toContain('Choisit une image')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('soumet le formulaire avec succès', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 1, description: 'Test' })
    })

    wrapper = mount(ObservationsFormIndex)

    // Remplir la description
    const descriptionInput = wrapper.find('#description')
    await descriptionInput.setValue('Une belle observation')

    // Simuler la sélection d'un fichier
    const fileInput = wrapper.find('#image')
    const file = new File(['dummy content'], 'test.jpg', { type: 'image/jpeg' })
    
    Object.defineProperty(fileInput.element, 'files', {
      value: [file],
      writable: false
    })

    // Soumettre le formulaire
    const form = wrapper.find('form')
    await form.trigger('submit')

    // Attendre que les promesses se résolvent
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(fetch).toHaveBeenCalledWith(
      '/api/observations/',
      expect.objectContaining({
        method: 'POST',
        body: expect.any(FormData)
      })
    )

    // Vérifier que les champs sont réinitialisés
    expect(wrapper.find('#description').element.value).toBe('')
  })

  it('émet l\'événement "added" après soumission réussie', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 1 })
    })

    wrapper = mount(ObservationsFormIndex)

    const descriptionInput = wrapper.find('#description')
    await descriptionInput.setValue('Test')

    const fileInput = wrapper.find('#image')
    const file = new File(['content'], 'test.jpg', { type: 'image/jpeg' })
    Object.defineProperty(fileInput.element, 'files', {
      value: [file],
      writable: false
    })

    const form = wrapper.find('form')
    await form.trigger('submit')

    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(wrapper.emitted('added')).toBeTruthy()
    expect(wrapper.emitted('added').length).toBe(1)
  })

  it('affiche "Envoi en cours..." pendant l\'upload', async () => {
    let resolvePromise
    const promise = new Promise(resolve => {
      resolvePromise = resolve
    })
    
    fetch.mockReturnValueOnce(promise)

    wrapper = mount(ObservationsFormIndex)

    const descriptionInput = wrapper.find('#description')
    await descriptionInput.setValue('Test')

    const fileInput = wrapper.find('#image')
    const file = new File(['content'], 'test.jpg', { type: 'image/jpeg' })
    Object.defineProperty(fileInput.element, 'files', {
      value: [file],
      writable: false
    })

    const form = wrapper.find('form')
    await form.trigger('submit')
    await wrapper.vm.$nextTick()

    const button = wrapper.find('button[type="submit"]')
    expect(button.text()).toBe('Envoi en cours...')
    expect(button.attributes('disabled')).toBeDefined()

    // Résoudre la promesse
    resolvePromise({ ok: true, json: async () => ({}) })
    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(button.text()).toBe('Ajouter')
    expect(button.attributes('disabled')).toBeUndefined()
  })

  it('affiche une erreur si la requête échoue', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 500
    })

    wrapper = mount(ObservationsFormIndex)

    const descriptionInput = wrapper.find('#description')
    await descriptionInput.setValue('Test')

    const fileInput = wrapper.find('#image')
    const file = new File(['content'], 'test.jpg', { type: 'image/jpeg' })
    Object.defineProperty(fileInput.element, 'files', {
      value: [file],
      writable: false
    })

    const form = wrapper.find('form')
    await form.trigger('submit')

    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(wrapper.text()).toContain('Erreur 500')
  })

  it('gère les erreurs réseau', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'))

    wrapper = mount(ObservationsFormIndex)

    const descriptionInput = wrapper.find('#description')
    await descriptionInput.setValue('Test')

    const fileInput = wrapper.find('#image')
    const file = new File(['content'], 'test.jpg', { type: 'image/jpeg' })
    Object.defineProperty(fileInput.element, 'files', {
      value: [file],
      writable: false
    })

    const form = wrapper.find('form')
    await form.trigger('submit')

    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(wrapper.text()).toContain('Network error')
  })

  it('accepte uniquement les formats d\'image spécifiés', () => {
    wrapper = mount(ObservationsFormIndex)

    const fileInput = wrapper.find('#image')
    expect(fileInput.attributes('accept')).toBe('.jpg,.jpeg,.png')
    expect(fileInput.attributes('type')).toBe('file')
  })

  it('les champs sont requis', () => {
    wrapper = mount(ObservationsFormIndex)

    const descriptionInput = wrapper.find('#description')
    const imageInput = wrapper.find('#image')

    expect(descriptionInput.attributes('required')).toBeDefined()
    expect(imageInput.attributes('required')).toBeDefined()
  })

  it('gère correctement le FormData avec description et image', async () => {
    let capturedFormData
    fetch.mockImplementationOnce((url, options) => {
      capturedFormData = options.body
      return Promise.resolve({
        ok: true,
        json: async () => ({})
      })
    })

    wrapper = mount(ObservationsFormIndex)

    const descriptionInput = wrapper.find('#description')
    await descriptionInput.setValue('Ma description')

    const fileInput = wrapper.find('#image')
    const file = new File(['content'], 'test.jpg', { type: 'image/jpeg' })
    Object.defineProperty(fileInput.element, 'files', {
      value: [file],
      writable: false
    })

    const form = wrapper.find('form')
    await form.trigger('submit')

    await wrapper.vm.$nextTick()
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(capturedFormData).toBeInstanceOf(FormData)
    expect(capturedFormData.get('description')).toBe('Ma description')
    expect(capturedFormData.get('image')).toBe(file)
  })
})