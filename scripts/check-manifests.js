#!/usr/bin/env node
/** Verify the plugin, marketplace, and package manifests parse and agree. */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { basename } from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url))
const errors = []

function load(rel) {
  try {
    return JSON.parse(readFileSync(`${root}/${rel}`, 'utf8'))
  } catch (error) {
    errors.push(`${rel}: ${error.message}`)
    return {}
  }
}

const plugin = load('.zcode-plugin/plugin.json')
const market = load('marketplace.json')
const pkg = load('package.json')
const entry = market.plugins?.[0] ?? {}

const expectedName = basename(root)
if (plugin.name !== expectedName) errors.push(`plugin name ${plugin.name} does not match directory ${expectedName}`)
if (entry.name !== plugin.name) errors.push(`marketplace entry name ${entry.name} does not match plugin ${plugin.name}`)
if (entry.source !== './') errors.push(`marketplace entry source ${entry.source} is not the repo root ./`)
const versions = new Set([plugin.version, entry.version, pkg.version])
if (versions.size !== 1) errors.push(`versions disagree: plugin ${plugin.version}, marketplace ${entry.version}, package ${pkg.version}`)
if (!/^\d+\.\d+\.\d+-zcode\.\d+$/.test(plugin.version)) errors.push(`version ${plugin.version} is not <upstream>-zcode.N`)

if (errors.length > 0) {
  for (const error of errors) console.error(`FAIL ${error}`)
  process.exitCode = 1
} else {
  console.log(`ok: manifests agree on ${plugin.name} ${plugin.version}`)
}
