// The pictures of the tools reach the model as pictures. The converter
// is shared with the production host (`@payroll/marketing-vision`); the
// pilot only re-exports it, so both use one implementation.
export { chatPictures, withPictures } from "@payroll/marketing-vision";
