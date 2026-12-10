import { z } from 'zod';

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const hexColor = z.string().regex(HEX_COLOR);

// The blocks the page builder offers, in its groups: layout, content and
// event details.
const BLOCK_TYPES = [
  'Section',
  'Row',
  'Grid',
  'Column',
  'Separator',
  'Spacer',
  'Heading',
  'Text',
  'Button',
  'Image',
  'EventHeader',
  'EventDetails',
  'ContactInfo',
  'PhotoGallery',
] as const;

type Block = {
  type: (typeof BLOCK_TYPES)[number];
  props: Record<string, string | Block[]>;
};

// The landing page is saved in Puck's data format: page settings in
// root.props, and blocks in content. A block's props are short texts and
// choices, or slots: lists of more blocks inside a Section, Row, Grid or
// Column.
const blockSchema: z.ZodType<Block> = z.lazy(() =>
  z.object({
    type: z.enum(BLOCK_TYPES),
    props: z
      .record(
        z.string().max(50),
        z.union([z.string().trim().max(5000), z.array(blockSchema).max(30)]),
      )
      .refine((props) => typeof props.id === 'string', 'Missing block id')
      .refine(
        // Buttons may only link out to https websites.
        ({ url }) =>
          typeof url !== 'string' || url === '' || url.startsWith('https://'),
        { path: ['url'], message: 'Links must start with https://' },
      )
      .refine(
        // Colours go into inline styles, so only "" or a hex colour.
        ({ background, border }) =>
          [background, border].every(
            (color) =>
              color === undefined ||
              color === '' ||
              (typeof color === 'string' && HEX_COLOR.test(color)),
          ),
        'Colours must be hex values like #1e293b',
      ),
  }),
);

const pageContentSchema = z.object({
  root: z.object({
    props: z.object({
      background: hexColor,
      text: hexColor,
      accentColor: hexColor,
      font: z.enum(['sans', 'serif', 'mono']),
    }),
  }),
  content: z.array(blockSchema).max(40),
});

export const pageSchema = z.object({
  name: z.string().trim().min(1).max(80),
  content: pageContentSchema,
});
export type PageDto = z.infer<typeof pageSchema>;

export const createPageSchema = pageSchema.extend({ eventId: z.uuid() });
export type CreatePageDto = z.infer<typeof createPageSchema>;
