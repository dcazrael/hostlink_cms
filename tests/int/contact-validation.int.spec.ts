// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { validateContactListings } from '@/plugins/validateContactListings'

const submit = (values: unknown[], contact: boolean) => {
  const execute = vi
    .fn<() => Promise<{ rows: { id: number }[] }>>()
    .mockResolvedValue({ rows: contact ? [{ id: 1 }] : [] })
  const data = { form: 1, submissionData: values.map((value) => ({ field: 'listings', value })) }
  return validateContactListings({
    data,
    operation: 'create',
    req: { payload: { db: { drizzle: { execute } } } },
  } as unknown as Parameters<typeof validateContactListings>[0])
}

describe('Contact submission API', () => {
  it('rejects missing, invalid, or duplicate planned counts on contact forms', async () => {
    for (const values of [[], [''], ['0'], ['1.5'], ['1e3'], ['-1'], ['5', '6'], [true]]) {
      await expect(submit(values, true)).rejects.toMatchObject({ status: 400 })
    }
  })

  it('accepts counts at and above the quote threshold', async () => {
    await expect(submit(['100'], true)).resolves.toHaveProperty('form', 1)
    await expect(submit(['101'], true)).resolves.toHaveProperty('form', 1)
  })

  it('does not require a count on unrelated forms', async () => {
    await expect(submit([], false)).resolves.toHaveProperty('form', 1)
  })
})
