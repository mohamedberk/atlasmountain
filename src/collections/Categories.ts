import type { CollectionConfig } from 'payload'

import { revalidateCollectionAfterChange, revalidateCollectionAfterDelete } from '@/hooks/revalidateOnChange'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'type', 'displayOrder', 'updatedAt'],
    description: 'Manage activity and transport categories',
  },
  defaultPopulate: {
    name: true,
    slug: true,
    type: true,
    icon: true,
    image: true,
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description: 'Category name (e.g., "Desert Adventures", "Mountain Adventures")',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      localized: true,
      admin: {
        description: 'URL-friendly identifier (auto-generated from name). Localized for SEO.',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.name) {
              return data.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '')
            }
            return value
          },
        ],
      },
    },
    {
      name: 'showTypeSelector',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Check this to create a Transport or Guide Region category instead of a regular Activity category.',
        condition: (data) => !data?.type || data.type === 'activity',
      },
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Activity', value: 'activity' },
        { label: 'Transport', value: 'transport' },
        { label: 'Guide Region', value: 'guide-region' },
      ],
      defaultValue: 'activity',
      admin: {
        // Hidden by default since almost every category here is an Activity —
        // only shown when the admin opts in via the checkbox above, or when
        // editing a category that's already Transport/Guide Region.
        condition: (data) => Boolean(data?.showTypeSelector) || (data?.type && data.type !== 'activity'),
      },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'icon',
      type: 'text',
      admin: {
        description: 'Select a Lucide icon for this category',
        components: {
          Field: '@/components/admin/IconPicker#IconPickerField',
        },
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'displayOrder',
      type: 'number',
      defaultValue: 0,
      index: true,
      admin: {
        description: 'Order for display (lower numbers appear first)',
      },
    },
    {
      name: 'seo',
      type: 'group',
      label: 'SEO',
      fields: [
        { name: 'metaTitle', type: 'text', localized: true },
        { name: 'metaDescription', type: 'textarea', localized: true },
        { name: 'keywords', type: 'text', localized: true },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateCollectionAfterChange],
    afterDelete: [revalidateCollectionAfterDelete as any],
  },
}
