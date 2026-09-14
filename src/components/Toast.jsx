/**
 * Legacy shim — re-exports Toast and useToast from components/ui/Toast
 * so any remaining `import Toast from '../components/Toast'` still works.
 */
export { Toast as default, Toast, useToast } from './ui/Toast';
