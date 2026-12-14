import { sql } from '@payloadcms/db-postgres'
import { APIError, type CollectionBeforeValidateHook } from 'payload'
import { parseListingCount } from '@/blocks/Pricing/pricing'

export const validateContactListings: CollectionBeforeValidateHook = async ({
  data,
  operation,
  req,
}) => {
  if (operation !== 'create' || !data?.form) return data
  const entries = Array.isArray(data.submissionData)
    ? data.submissionData.filter((item) => item?.field === 'listings')
    : []
  if (entries.length === 1 && parseListingCount(entries[0].value) !== null) return data

  // A submission only contains a form ID. Check the saved blocks instead of trusting
  // a client-supplied form type, title, query parameter or referrer.
  const id = Number(data.form.id ?? data.form)
  if (!Number.isSafeInteger(id)) return data
  const result = await req.payload.db.drizzle.execute(sql`
    SELECT 1 FROM pages_blocks_contact WHERE form_id = ${id}
    UNION ALL
    SELECT 1 FROM landing_sections_blocks_contact WHERE form_id = ${id}
    UNION ALL
    SELECT 1 FROM pages_blocks_form_block f
      JOIN pages p ON f._parent_id = p.id
      WHERE p.slug = 'contact' AND f.form_id = ${id}
    LIMIT 1
  `)
  if (result.rows.length) {
    throw new APIError('運営予定の物件数を1以上の整数で入力してください。', 400)
  }
  return data
}
