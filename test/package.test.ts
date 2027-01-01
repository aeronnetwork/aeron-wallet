import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadConfig } from '../src/config.js'
import { PACKAGE_NAME, PACKAGE_VERSION } from '../src/version.js'

const read = (path: string) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'))
const pkg = read('package.json')

describe('release metadata', () => {
  it('reads the name and version from package.json', () => {
    expect(PACKAGE_NAME).toBe(pkg.name)
    expect(PACKAGE_VERSION).toBe(pkg.version)
  })

  it.each(['mcp.json', 'gemini-extension.json', 'plugin/.mcp.json'])('%s launches this exact release', (path) => {
    const server = read(path).mcpServers['aeron-wallet']
    expect(server.args).toEqual(['-y', `${pkg.name}@${pkg.version}`, 'mcp'])
    expect(server.env).toBeUndefined()
  })

  it('carries one version in every manifest', () => {
    const server = read('server.json')
    const versions = [
      server.version,
      server.packages[0].version,
      read('plugin.json').version,
      read('gemini-extension.json').version,
      read('plugin/.claude-plugin/plugin.json').version,
      read('.claude-plugin/marketplace.json').plugins[0].version,
    ]
    expect(new Set(versions)).toEqual(new Set([pkg.version]))
  })

  it('matches what the MCP Registry checks', () => {
    const server = read('server.json')
    expect(server.packages[0].identifier).toBe(pkg.name)
    expect(server.name).toBe(pkg.mcpName)
    expect(server.description.length).toBeLessThanOrEqual(100)
  })

  it('uses X Layer with no settings', () => {
    expect(loadConfig({}).network).toBe('eip155:196')
  })
})
