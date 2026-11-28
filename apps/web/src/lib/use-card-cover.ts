import { useCallback, useEffect, useState } from "react";

// Início: o saldo e os cartões ficam parados e o cartão de transações rola por cima deles. Passe
// `scrollRef` na área que rola, `balanceRef` no saldo grande e `cardRef` no cartão. `lifted` diz
// que o cartão já cobre algo (ganha sombra); `collapsed`, que ele já cobriu o saldo grande (o saldo
// compacto aparece na barra de cima).
export function useCardCover() {
	const [scrollEl, setScrollEl] = useState<HTMLElement | null>(null);
	const [balanceEl, setBalanceEl] = useState<HTMLElement | null>(null);
	const [cardEl, setCardEl] = useState<HTMLElement | null>(null);
	const [state, setState] = useState({
		lifted: false,
		collapsed: false,
	});

	const measure = useCallback(() => {
		if (!scrollEl || !balanceEl || !cardEl) {
			setState((prev) =>
				prev.lifted || prev.collapsed
					? { lifted: false, collapsed: false }
					: prev,
			);
			return;
		}
		const cardTop = cardEl.getBoundingClientRect().top;
		const balanceBottom = balanceEl.getBoundingClientRect().bottom;
		const next = {
			lifted: scrollEl.scrollTop > 0,
			collapsed: cardTop < balanceBottom,
		};
		setState((prev) =>
			prev.lifted === next.lifted && prev.collapsed === next.collapsed
				? prev
				: next,
		);
	}, [scrollEl, balanceEl, cardEl]);

	useEffect(() => {
		measure();
		if (!scrollEl) return;
		scrollEl.addEventListener("scroll", measure, { passive: true });
		window.addEventListener("resize", measure);
		return () => {
			scrollEl.removeEventListener("scroll", measure);
			window.removeEventListener("resize", measure);
		};
	}, [scrollEl, measure]);

	return {
		scrollRef: setScrollEl,
		balanceRef: setBalanceEl,
		cardRef: setCardEl,
		lifted: state.lifted,
		collapsed: state.collapsed,
	};
}
