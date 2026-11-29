/**
 * Dialog Primitives
 *
 * Minimal Radix UI Dialog root and portal wrappers used by lazy modal islands
 * (SearchDialogContent, CommandPaletteContent).
 */

import * as DialogPrimitive from '@radix-ui/react-dialog';

const Dialog = DialogPrimitive.Root;
const DialogPortal = DialogPrimitive.Portal;

export { Dialog, DialogPortal };
