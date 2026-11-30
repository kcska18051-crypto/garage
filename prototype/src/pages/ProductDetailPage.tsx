import {PRODUCT_DEMO_REVIEW_COUNT,PRODUCT_DEMO_QUESTION_COUNT} from '../features/product-detail/ProductCommunity'
import {ProductSectionNav} from '../features/product-detail/ProductSectionNav'
import { useEffect, useState } from 'react'
import {useProfile} from '../state/ProfileState'
import {ProductRecentlyViewed} from '../features/product-detail/ProductRecentlyViewed'
import { useLocation, useNavigate } from 'react-router-dom'
import { DemoLink as Link } from '../app/DemoLink'
import { defaultOffer, findOffer, money, offerSelections, productDetail } from '../data/productDetailData'
import { Breadcrumbs } from '../features/catalog/Breadcrumbs'
import { ProductGallery } from '../features/product-detail/ProductGallery'
import { ProductHeadingTools } from '../features/product-detail/ProductHeadingTools'
import { ProductMobilePurchase, ProductPurchase, type CommercialState } from '../features/product-detail/ProductPurchase'
import { ProductSections } from '../features/product-detail/ProductSections'
import { ProductVariants } from '../features/product-detail/ProductVariants'
import { useCommerce } from '../state/CommerceState'
import '../features/product-detail/ProductDetail.css'
import '../features/product-detail/ProductDetailApproved.css'
import '../features/product-detail/ProductRichContent.css'

export function ProductDetailPage({ initialOfferId }: { initialOfferId?:string } = {}) {
  const [commercialState, setCommercialState] = useState<CommercialState>('available')
  const [quantity,setQuantity] = useState(1)
  const location=useLocation()
  const navigate=useNavigate()
  const initialOffer = productDetail.offers.find(offer=>offer.id===initialOfferId) ?? defaultOffer
  const requestedOfferId=new URLSearchParams(location.search).get('variant')
  const offer=productDetail.offers.find(candidate=>candidate.id===requestedOfferId) ?? initialOffer
  const {recordRecentlyViewed}=useProfile()
  useEffect(()=>{recordRecentlyViewed(offer.id)},[offer.id,recordRecentlyViewed])
  const selections=offerSelections(offer)
  const commerce = useCommerce()
  const favorite = commerce.favoriteIds.has(productDetail.id)
  const compared = commerce.compareIds.has(productDetail.id)
  const selectVariant = (groupId: string, value: string) => {
    const exact = findOffer({ ...selections, [groupId]: value })
    const next = exact ?? productDetail.offers.find((candidate) => candidate.options[groupId] === value)
    if (!next) return
    const params=new URLSearchParams(location.search)
    params.set('variant',next.id)
    navigate({pathname:location.pathname,search:`?${params}`,hash:location.hash},{replace:true,preventScrollReset:true})
  }
  return <main className="product-page product-page-approved">
    <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Каталог', to: '/catalog' }, { label: 'Компрессорное оборудование', to: '/catalog/compressor-equipment' }, { label: 'Винтовые компрессоры', to: '/catalog/compressor-equipment/screw-compressors' }, { label: productDetail.brand }]} />
    <header className="product-heading">
      <div className="product-labels">{productDetail.labels.map((label) => <span key={label}>{label}</span>)}</div>
      <h1>{productDetail.name}</h1>
      <p className="product-data-note" aria-live="polite">Выбранный вариант: {Object.values(offer.options).join(' · ')}. Параметры демонстрационные, не подтверждены поставщиком.</p>
      <ProductHeadingTools sku={offer.sku} favorite={favorite} compared={compared} onToggleFavorite={() => commerce.toggleFavorite(productDetail.id)} onToggleCompare={() => commerce.toggleCompare(productDetail.id)} productPath={`/product/${offer.id}/`}>
        <strong title="Демонстрационная оценка">★ {productDetail.rating}</strong><button type="button" onClick={() => document.querySelector('#reviews')?.scrollIntoView()}>{PRODUCT_DEMO_REVIEW_COUNT} примера отзывов</button><button type="button" onClick={() => document.querySelector('#questions')?.scrollIntoView()}>{PRODUCT_DEMO_QUESTION_COUNT} примера вопросов</button><span>{productDetail.warranty}</span>
      </ProductHeadingTools>
    </header>
    <section className="product-hero">
      <ProductGallery images={productDetail.gallery} name={productDetail.name} offer={offer} state={commercialState} quantity={quantity} />
      <div className="product-identity"><Link className="product-identity__brand" to="/brand/remeza/">{productDetail.brand}</Link><ProductVariants groups={productDetail.variantGroups} selections={selections} offers={productDetail.offers} onChange={selectVariant} /><h2>Ключевые характеристики</h2><dl className="product-key-specs">{productDetail.keySpecs.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl><a className="product-all-specs" href="#characteristics">Все характеристики ↓</a></div>
      <ProductPurchase offer={offer} state={commercialState} onStateChange={setCommercialState} quantity={quantity} onQuantityChange={setQuantity} />
    </section>
    <ProductSectionNav purchase={commercialState === 'available' && (
      <div className="product-section-bar__purchase">
        <strong>{money(offer.price)}</strong>
        <button type="button" className="button button--dark" data-action-tone="purchase" onClick={() => commerce.addToCart(offer.id, quantity)}>
          {commerce.cartIds.has(offer.id) ? 'В корзине' : 'Купить'}
        </button>
      </div>
    )}/>
    <ProductSections offer={offer} />
    <ProductRecentlyViewed/>
    <ProductMobilePurchase offer={offer} state={commercialState} quantity={quantity} />
  </main>
}
