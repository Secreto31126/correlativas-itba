<script lang="ts">
	import type { FilledSubject } from '#lib/types/subjects.ts';

	import { browser } from '$app/env';
	import { preventDefault } from '#lib/modules/preventDefault.ts';

	interface Props {
		subject: FilledSubject;
		famous: string | undefined;
		expanded: boolean;
		show: string[];
		highlighted: string[];
		selecting: boolean;
		selected: boolean;
		tabindex: number;
		strike: boolean;
		code: boolean;
		credits: boolean;
		requires: boolean;
		onin: (code: string) => void;
		onout: (code: string) => void;
		ontoggle: (code: string) => void;
		onexpand: (code: string) => void;
		oncontextmenu: (code: string) => void;
	}

	let {
		subject,
		famous,
		expanded,
		show,
		highlighted,
		selecting,
		selected,
		tabindex,
		strike,
		code,
		credits,
		requires,
		onin,
		onout,
		ontoggle,
		onexpand,
		oncontextmenu
	}: Props = $props();

	const webkit = browser ? 'webkitConvertPointFromNodeToPage' in window : undefined;

	const mouse = browser ? window.matchMedia('(pointer: fine)').matches : undefined;

	let im_famous = $derived(famous === subject.codec);

	function event(type: 'in' | 'out' | 'toggle' | 'contextmenu') {
		if (type === 'contextmenu' && !webkit) return () => oncontextmenu(subject.codec);
		if (type === 'in' && mouse) return () => onin(subject.codec);
		if (type === 'out' && mouse) return () => onout(subject.codec);
		if (type === 'toggle' && !mouse) return () => ontoggle(subject.codec);
		if (type === 'toggle' && mouse) return () => onexpand(subject.codec);

		return () => {};
	}

	function fullInfo(): string {
		const comments = [] as string[];

		if (code) {
			comments.push(subject.code);
		}

		if (credits && subject.credits) {
			if (subject.credits === 1) comments.push('1 crédito');
			else comments.push(`${subject.credits} créditos`);
		}

		if (requires && subject.requires) {
			comments.push(`${subject.requires} requeridos`);
		}

		return subject.formal + (comments.length ? ` (${comments.join(', ')})` : '');
	}

	let touchStartX: number;
	let touchStartY: number;
	let safariTimeout: ReturnType<typeof setTimeout>;
	function safariContextMenu(type: 'start' | 'end' | 'move') {
		if (!browser || mouse || !webkit) {
			return () => {};
		}

		if (type === 'start') {
			return (e: TouchEvent) => {
				touchStartX = e.touches[0].clientX;
				touchStartY = e.touches[0].clientY;

				safariTimeout = setTimeout(() => {
					oncontextmenu(subject.codec);
				}, 500);
			};
		}

		if (type === 'end') {
			return () => clearTimeout(safariTimeout);
		}

		if (type === 'move') {
			return (e: TouchEvent) => {
				const moveX = e.touches[0].clientX;
				const moveY = e.touches[0].clientY;

				// Cancel long-press if the touch moves significantly
				if (Math.abs(moveX - touchStartX) > 10 || Math.abs(moveY - touchStartY) > 10) {
					clearTimeout(safariTimeout);
				}
			};
		}

		return () => {};
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
	id={subject.codec}
	data-parents={subject.parentc.join(' ')}
	class="relative flex cursor-pointer touch-none flex-col
		justify-center rounded-xl border-2 p-1 outline-hidden
		backdrop-blur-xs transition-[color,background-color,border-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to,box-shadow] duration-500 ease-in-out
		md:max-w-[15%] md:rounded-2xl md:border-4 md:p-2 dark:shadow-gray-300/5"
	class:famous={im_famous}
	class:show={show.includes(subject.codec)}
	class:hide={famous && !highlighted.includes(subject.codec)}
	class:strike
	class:shadow-xl={highlighted.includes(subject.codec)}
	class:cursor-pointer!={expanded}
	class:hover:shadow-xl={!famous}
	title={subject.name}
	role="cell"
	{tabindex}
	onfocusin={preventDefault(event('in'))}
	onmouseenter={preventDefault(event('in'))}
	onfocusout={preventDefault(event('out'))}
	onmouseleave={preventDefault(event('out'))}
	onclick={preventDefault(event(selecting ? 'contextmenu' : 'toggle'))}
	oncontextmenu={preventDefault(event('contextmenu'))}
	ontouchstart={safariContextMenu('start')}
	ontouchend={safariContextMenu('end')}
	ontouchmove={safariContextMenu('move')}
>
	{#if selected}
		<span class="absolute top-0 right-0 h-4 w-4 translate-x-1/2 translate-y-[-50%] md:h-6 md:w-6">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
				fill="#0D0"
				class="size-4 rounded-xl bg-white md:size-6 dark:bg-zinc-900"
			>
				<path
					fill-rule="evenodd"
					clip-rule="evenodd"
					d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
				></path>
			</svg>
		</span>
	{/if}
	<p class="m-0 transform-gpu text-sm will-change-contents select-none md:text-2xl">
		{im_famous && expanded ? fullInfo() : subject.name}
	</p>
</div>

<style lang="postcss">
	div {
		border-color: var(--color);
		z-index: 1;
	}

	.hide {
		z-index: 0;
		opacity: 0.3;
	}

	.show {
		background-color: var(--b-color);
		z-index: 1;
	}

	.famous {
		z-index: 2;
	}

	.strike {
		position: relative;
		--color: rgb(60, 60, 60);
		--b-color: rgb(60, 60, 60, 0.4);
	}

	.strike::after {
		content: ' ';
		position: absolute;
		top: 50%;
		left: -3%;
		width: 0;
		height: 10px;
		opacity: 80%;
		transform: translateY(-50%);
		background: repeat-x
			url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB0AAAAKAQMAAAByjsdvAAAABlBMVEUAAADdMzNrjRuKAAAAAXRSTlMAQObYZgAAADdJREFUCNdj+MMABP8ZGCQY/h9g+MHw/AHzDwbGD+w/GBhq6h8wMNj/b2BgkP8HVMMPUsn+gQEAsTkQNRVnI4cAAAAASUVORK5CYII=);
		animation: strike 0.3s linear 0s 1 forwards;
	}

	@keyframes strike {
		to {
			width: 106%;
		}
	}
</style>
