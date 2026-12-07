import { ContactDialog } from '../forms/ContactDialog'
import { useState } from 'react'
import { RentalAvailability } from '../services/RentalAvailability'
import { money, productDetail, type ProductOffer } from '../../data/productDetailData'
import { useCommerce } from '../../state/CommerceState'
import { CommercialProposal } from './CommercialProposal'
import { formatAvailability } from '../../utils/availability'

export type CommercialState = 'available' | 'order' | 'unavailable' | 'discontinued'

const stateMap: Record<CommercialState, { label: string; switchLabel?: string; action: string; tone: string; stocks: Array<[string, string]> }> = {
  available: { label: formatAvailability('available', 2), switchLabel: 'В наличии', action: 'В корзину', tone: 'positive', stocks: [['Ярославль', 'Самовывоз сегодня'], ['Вологда', 'Получение ориентировочно завтра']] },
  order: { label: 'Под заказ', action: 'Запросить срок', tone: 'warning', stocks: [['Ярославль', 'Поставка ориентировочно 5–7 дней'], ['Вологда', 'Поставка ориентировочно 6–8 дней']] },
  unavailable: { label: 'Нет в наличии', action: 'Уведомить о поступлении', tone: 'negative', stocks: [['Ярославль', 'Нет в наличии'], ['Вологда', 'Нет в наличии']] },
  discontinued: { label: 'Снят с производства', action: 'Показать аналоги', tone: 'neutral', stocks: [['Ярославль', 'Поставка прекращена'], ['Вологда', 'Поставка прекращена']] },
}

type Props = { offer: ProductOffer; state: CommercialState; onStateChange(state: CommercialState): void; quantity:number; onQuantityChange(quantity:number):void }

export function GalleryPurchasePanel({ offer, state, quantity }: { offer: ProductOffer; state: CommercialState; quantity:number }) {
  const commerce = useCommerce()
  const current = stateMap[state]
  return <aside className="gallery-purchase" aria-label="Покупка в увеличенном просмотре">
    <small>Артикул {offer.sku}</small><h3>{productDetail.name}</h3><strong>{money(offer.price)}</strong>
    <p className={`product-status product-status--${current.tone}`}><i aria-hidden="true" />{current.label}</p>
    <button className="button button--dark" data-action-tone={state === 'available' ? 'purchase' : 'request'} type="button" disabled={state !== 'available'} onClick={() => commerce.addToCart(offer.id,quantity)}>{state === 'available' ? 'В корзину' : current.action}</button>
  </aside>
}

export function ProductPurchase({ offer, state, onStateChange, quantity, onQuantityChange }: Props) {
  const commerce = useCommerce()
  const [feedback, setFeedback] = useState('')
  const [callbackOpen, setCallbackOpen] = useState(false)
  const [proposalOpen, setProposalOpen] = useState(false)
  const current = stateMap[state]
  const saving = offer.oldPrice - offer.price
  const inCart = commerce.cartIds.has(offer.id)
  const primaryAction = () => {
    if (state === 'available') commerce.addToCart(offer.id,quantity)
    else if (state === 'order') setFeedback('Запрос срока подготовлен. Менеджер уточнит поставку.')
    else if (state === 'unavailable') setFeedback('Уведомление о поступлении включено в демонстрационном режиме.')
    else document.querySelector('#analogs')?.scrollIntoView()
  }
  return <aside className="product-purchase-shell" aria-label="Покупка товара">
    <div className="product-purchase product-purchase__box">
    <div className="product-purchase__price"><del>{money(offer.oldPrice)}</del><strong>{money(offer.price)}</strong><span>Выгода {money(saving)}</span></div>
    {state === 'available' && <div className="product-purchase__buy-row"><div className="product-quantity" aria-label="Количество товара"><button type="button" aria-label="Уменьшить количество" onClick={() => onQuantityChange(Math.max(1, quantity - 1))}>−</button><output>{quantity}</output><button type="button" aria-label="Увеличить количество" onClick={() => onQuantityChange(Math.min(999, quantity + 1))}>+</button></div><button className="button button--dark" data-action-tone={state === 'available' ? 'purchase' : 'request'} type="button" onClick={primaryAction}>{inCart ? 'В корзине' : current.action}</button></div>}
    {state !== 'available' && <button className="button button--dark" data-action-tone="request" type="button" onClick={primaryAction}>{current.action}</button>}
    {(state === 'available' || state === 'order') && <button className="button" type="button" onClick={() => setFeedback('Быстрый заказ подготовлен. Менеджер свяжется для подтверждения.')}>Купить в один клик</button>}

    <div className="product-finance" aria-label="Способы финансирования">{['Купить в кредит', 'В рассрочку', 'В лизинг'].map((label) => <button type="button" key={label} aria-label={label} onClick={() => setFeedback(`${label}: условия будут рассчитаны после подтверждения данных.`)}><span aria-hidden="true">○</span>{label}<small>Условия уточняются</small></button>)}</div>
    </div>
    <RentalAvailability key={offer.id} productId={offer.id} prominent/>
    <div className="product-fulfillment">
    <p className={`product-status product-status--${current.tone}`}><i aria-hidden="true" /><strong>{current.label}</strong></p>
    <div className="product-stock" aria-label="Наличие по городам">{current.stocks.map(([city, note]) => <div key={city}><strong className="product-stock__city">{city}</strong><span>{note}</span></div>)}</div>
    </div>
    <button className="product-purchase__proposal" type="button" onClick={() => setProposalOpen(true)}>Коммерческое предложение</button>
    <section className="product-manager-contact" aria-labelledby="product-manager-title">
      <h2 id="product-manager-title">Связаться с менеджером</h2>
      <div className="product-manager-contact__channels" aria-label="Мессенджеры">
        <span>MAX</span>
        <span>Telegram</span>
      </div>
      <p>Ссылки на чаты пока уточняются.</p>
      <button className="button" type="button" onClick={() => setCallbackOpen(true)}>Заказать обратный звонок</button>
    </section>
    {callbackOpen && <ContactDialog mode="callback" onClose={() => setCallbackOpen(false)} />}
    <details className="product-purchase__demo"><summary>Состояния товара · демонстрация</summary>    <div className="product-state-switch" role="group" aria-label="Демонстрация статуса товара">
      <span>Показать состояние</span><div>{(Object.keys(stateMap) as CommercialState[]).map((key) => <button type="button" key={key} aria-label={stateMap[key].switchLabel ?? stateMap[key].label} aria-pressed={state === key} onClick={() => { onStateChange(key); setFeedback('') }}>{stateMap[key].switchLabel ?? stateMap[key].label}</button>)}</div>
    </div>
</details>
    {feedback && <p className="product-feedback" role="status">{feedback}</p>}
    {proposalOpen && <CommercialProposal offer={offer} quantity={quantity} onClose={() => setProposalOpen(false)} />}
  </aside>
}

export function ProductMobilePurchase({ offer, state, quantity }: { offer: ProductOffer; state: CommercialState; quantity:number }) {
  const commerce = useCommerce()
  const current = stateMap[state]
  return <div className="product-mobile-purchase"><div><small>{current.label}</small><strong>{money(offer.price)}</strong></div><button className="button button--dark" data-action-tone={state === 'available' ? 'purchase' : 'request'} type="button" onClick={() => state === 'available' ? commerce.addToCart(offer.id,quantity) : document.querySelector('.product-purchase')?.scrollIntoView()}>{state === 'available' && commerce.cartIds.has(offer.id) ? 'В корзине' : current.action}</button></div>
}
