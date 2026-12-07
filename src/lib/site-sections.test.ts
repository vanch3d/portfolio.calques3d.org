import { describe, expect, it } from 'vitest'
import { isCurrentSection, navPlacementFor, SITE_SECTIONS } from './site-sections'

describe('navPlacementFor', () => {
  it('pins the bar on the home route', () => {
    expect(navPlacementFor('/')).toBe('fixed')
  })

  it('puts the bar in flow on section, nested and unknown routes', () => {
    expect(navPlacementFor('/research')).toBe('inline')
    expect(navPlacementFor('/case-studies/hivemq/data-hub')).toBe('inline')
    expect(navPlacementFor('/this-page-does-not-exist')).toBe('inline')
  })

  it('puts the bar in flow when the pathname is unknown', () => {
    expect(navPlacementFor(null)).toBe('inline')
  })
})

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
