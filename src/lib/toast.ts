import { type ExternalToast, toast as sonner } from "sonner";

export type ToastOptions = ExternalToast & { dedupeKey?: string };

export function toast(message: string, options: ToastOptions = {}) {
	return sonner(message, options);
}

export const showToast = {
	success: (message: string, options?: ExternalToast) => sonner.success(message, options),
	error: (message: string, options?: ExternalToast) => sonner.error(message, options),
	info: (message: string, options?: ExternalToast) => sonner.info(message, options),
	warning: (message: string, options?: ExternalToast) => sonner.warning(message, options),
	dismiss: (id?: string | number) => sonner.dismiss(id),
};
