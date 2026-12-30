import { describe, test, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
const { axe, toHaveNoViolations } = require('jest-axe');
import App from './App.vue';

expect.extend(toHaveNoViolations);

test('App loads', () => {
  const wrapper = mount(App);

  expect(wrapper.text()).toContain('Art by Nathalie Garfinkle');
});

it('App does not have programmatic accessibility violations', async () => {
  const wrapper = mount(App);
  const results = await axe(wrapper.element);

  // does not check color contrast
  expect(results).toHaveNoViolations();
});

describe('Modal', () => {
  test('Modal is hidden by default', () => {
    const wrapper = mount(App, {
      attachTo: document.body,
    });

    expect(wrapper.find('.modal').isVisible()).toBe(false);
  });

  test('Artwork button is wired to the native dialog and loads its details', async () => {
    const wrapper = mount(App, {
      attachTo: document.body,
    });
    const dialog = wrapper.find('#my-dialog');
    const openButton = wrapper.find('#btn-dialog-HelloGreenDog');

    expect(dialog.element.tagName).toBe('DIALOG');
    expect(openButton.attributes('command')).toBe('show-modal');
    expect(openButton.attributes('commandfor')).toBe('my-dialog');

    await openButton.trigger('click');

    expect(document.body.classList.contains('modal-open')).toBe(true);
    expect(wrapper.find('.modal-title').text()).toBe('Hello, Green Dog');
    wrapper.unmount();
  });

  test('Close button uses the native dialog close command and clears modal state', async () => {
    const wrapper = mount(App, {
      attachTo: document.body,
    });
    const openButton = wrapper.find('#btn-dialog-HelloGreenDog');

    await openButton.trigger('click');
    expect(document.body.classList.contains('modal-open')).toBe(true);

    const closeButton = wrapper.find('.close-modal');
    expect(closeButton.attributes('command')).toBe('close');
    expect(closeButton.attributes('commandfor')).toBe('my-dialog');

    await closeButton.trigger('click');

    expect(document.body.classList.contains('modal-open')).toBe(false);
    wrapper.unmount();
  });
});

describe('Tab', () => {
  test('Artwork tab is selected by default', () => {
    const wrapper = mount(App, {
      attachTo: document.body,
    });

    expect(wrapper.find('#artTab').isVisible()).toBe(true);
  });

  test('Artwork tab shows all art pieces by default', () => {
    const wrapper = mount(App);

    const artworkDiv = wrapper.find('#artTab');
    const images = artworkDiv.findAll('img[src$=".webp"]');
    expect(images).toHaveLength(33);
  });

  test('Artwork tab - filter shows subset of artwork and only 1 filter is applied at a time', async () => {
    const wrapper = mount(App);

    wrapper.find('summary').trigger('click');

    const printmakingButton = wrapper
      .findAll('input')
      .filter((input) => input.attributes('aria-label') === 'Printmaking')
      .at(0);
    await printmakingButton.trigger('click');

    let artworkDiv = wrapper.find('#artTab');
    let images = artworkDiv.findAll('img[src$=".webp"]');

    expect(images).toHaveLength(6);

    const watercolorButton = wrapper
      .findAll('input')
      .filter((input) => input.attributes('aria-label') === 'Watercolor & Ink')
      .at(0);
    await watercolorButton.trigger('click');

    artworkDiv = wrapper.find('#artTab');
    images = artworkDiv.findAll('img[src$=".webp"]');
    expect(images).toHaveLength(27);
  });

  test('Events tab is not selected', () => {
    const wrapper = mount(App, {
      attachTo: document.body,
    });

    expect(wrapper.find('#eventTab').isVisible()).toBe(false);
  });

  test('Select Events tab', async () => {
    const wrapper = mount(App, {
      attachTo: document.body,
    });

    expect(wrapper.find('#eventTab').isVisible()).toBe(false);
    await wrapper.find('#tab-Events').trigger('click');
    expect(wrapper.find('#eventTab').isVisible()).toBe(true);
  });

  test('Select Art tab after visiting Events tab', async () => {
    const wrapper = mount(App, {
      attachTo: document.body,
    });

    expect(wrapper.find('#eventTab').isVisible()).toBe(false);
    await wrapper.find('#tab-Events').trigger('click');
    expect(wrapper.find('#eventTab').isVisible()).toBe(true);
    await wrapper.find('#tab-Art').trigger('click');
    expect(wrapper.find('#eventTab').isVisible()).toBe(false);
    expect(wrapper.find('#artTab').isVisible()).toBe(true);
  });
});
