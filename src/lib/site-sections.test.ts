import { describe, expect, it } from 'vitest'
import { isCurrentSection, SITE_SECTIONS } from './site-sections'

describe('SITE_SECTIONS', () => {
  it('lists the five primary sections in nav order', () => {
    expect(SITE_SECTIONS.map((section) => section.key)).toEqual([
      'research',
      'engineering',
      'case_studies',
      'publications',
      'lab',
    ])
  })
})

describe('isCurrentSection', () => {
  it('matches the section root', () => {
    expect(isCurrentSection('/research', '/research')).toBe(true)
  })

  it('matches a route beneath the section', () => {
    expect(isCurrentSection('/case-studies/hivemq/data-hub', '/case-studies')).toBe(true)
  })

  it('does not match a sibling that shares a prefix', () => {
    expect(isCurrentSection('/research-notes', '/research')).toBe(false)
  })

  it('does not match the home route or another section', () => {
    expect(isCurrentSection('/', '/lab')).toBe(false)
    expect(isCurrentSection('/engineering', '/lab')).toBe(false)
  })

  it('is false when the pathname is unknown', () => {
    expect(isCurrentSection(null, '/lab')).toBe(false)
  })
})
