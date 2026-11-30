import { useCallback, useState, type FormEvent } from 'react'
import { PhoneHint, PHONE_PLACEHOLDER } from '../forms/PhoneHint'
import { isServicePhoneValid } from '../services/serviceRequestValidation'
import { CartDialog } from '../cart/CartDialog'
import { FormLegalConsents } from '../forms/FormLegalConsents'
import { useCustomerField, useCustomerFormDefaults } from '../../hooks/useCustomerFormDefaults'
import './ProductCommunity.css'

const reviews = [
  {name:'Алексей · пример', date:'2026-11-18', rating:5, text:'Удобно сравнивать варианты и сохранять подборку. В этом примере показан развёрнутый отзыв покупателя.'},
  {name:'Марина · пример', date:'2026-11-12', rating:4, text:'Перед заказом хотелось бы уточнить комплектацию. Пример отзыва с вопросом к магазину.'},
  {name:'Игорь · пример', date:'2026-11-05', rating:5, text:'В карточке удобно находить документы и выбранные параметры. Иллюстрация короткого отзыва.'},
]
const questions = [
  {name:'Антон · пример',date:'2026-11-19',question:'Как уточнить комплектацию выбранного варианта?',answer:'Укажите артикул и нужный вариант в форме «Запросить документы». Комплект поставки нужно сверить с документацией поставщика.'},
  {name:'Ольга · пример',date:'2026-11-10',question:'Где посмотреть условия доставки в мой город?',answer:'Выберите регион в шапке и откройте раздел «Доставка и оплата». Возможность, стоимость и сроки требуют отдельного подтверждения.'},
]
export const PRODUCT_DEMO_REVIEW_COUNT=reviews.length
export const PRODUCT_DEMO_QUESTION_COUNT=questions.length
const dateLabel=(date:string)=>new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})
function CommunityForm({mode,onClose}:{mode:'review'|'question';onClose():void}) {
  const customer=useCustomerFormDefaults()
  const [name,setName]=useCustomerField(customer.name),[email,setEmail]=useCustomerField(customer.email),[phone,setPhone]=useCustomerField(customer.phone)
  const [text,setText]=useState(''),[rating,setRating]=useState('5'),[personal,setPersonal]=useState(false),[agreement,setAgreement]=useState(false),[attempted,setAttempted]=useState(false),[saved,setSaved]=useState(false)
  const nameInvalid=!name.trim(),emailInvalid=!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),textInvalid=text.trim().length<10,phoneInvalid=Boolean(phone.trim())&&!isServicePhoneValid(phone)
  function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();setAttempted(true);if(nameInvalid||emailInvalid||phoneInvalid||textInvalid||!personal||!agreement){event.currentTarget.querySelector<HTMLElement>(nameInvalid?'input[autocomplete="name"]':emailInvalid?'input[type="email"]':phoneInvalid?'input[type="tel"]':textInvalid?'textarea':'input[type="checkbox"]:not(:checked)')?.focus();return}setSaved(true)}
  return <CartDialog title={mode==='review'?'Оставить отзыв':'Задать вопрос'} onClose={onClose} className="product-community-dialog">{saved?<div role="status"><h3>Черновик готов</h3><p>{mode==='review'?'Отзыв':'Вопрос'} сохранён только в открытой форме. Отправка и публикация появятся после подключения сервиса и модерации.</p><button className="button" type="button" onClick={onClose}>Закрыть</button></div>:<form noValidate onSubmit={submit}><p className="product-community__note">Демонстрационная форма. Данные не отправляются и не публикуются.</p><label>Ваше имя<input autoComplete="name" value={name} onChange={event=>setName(event.target.value)} aria-invalid={attempted&&nameInvalid}/></label>{attempted&&nameInvalid&&<span className="field-error" role="alert">Укажите имя</span>}<label>Email для ответа<input type="email" autoComplete="email" value={email} onChange={event=>setEmail(event.target.value)} aria-invalid={attempted&&emailInvalid}/></label>{attempted&&emailInvalid&&<span className="field-error" role="alert">Укажите корректный email</span>}<label>Телефон (необязательно)<input type="tel" autoComplete="tel" placeholder={PHONE_PLACEHOLDER} value={phone} onChange={event=>setPhone(event.target.value)} aria-invalid={attempted&&phoneInvalid} aria-describedby={attempted&&phoneInvalid?'community-phone-hint community-phone-error':'community-phone-hint'}/></label><PhoneHint id="community-phone-hint"/>{attempted&&phoneInvalid&&<span id="community-phone-error" className="field-error" role="alert">Укажите корректный телефон или оставьте поле пустым</span>}{mode==='review'&&<fieldset><legend>Ваша оценка</legend>{[5,4,3,2,1].map(value=><label key={value}><input type="radio" name="review-rating" value={value} checked={rating===String(value)} onChange={event=>setRating(event.target.value)}/>{value} ★</label>)}</fieldset>}<label>{mode==='review'?'Ваш отзыв':'Ваш вопрос'}<textarea rows={4} value={text} onChange={event=>setText(event.target.value)} aria-invalid={attempted&&textInvalid}/></label>{attempted&&textInvalid&&<span className="field-error" role="alert">Напишите не менее 10 символов</span>}<FormLegalConsents personalDataAccepted={personal} agreementAccepted={agreement} onPersonalDataChange={setPersonal} onAgreementChange={setAgreement} showErrors={attempted}/><button className="button" type="submit">Сохранить черновик</button></form>}</CartDialog>
}
export function ProductCommunity(){
 const [index,setIndex]=useState(0),[mode,setMode]=useState<'review'|'question'|null>(null)
 const close=useCallback(()=>setMode(null),[])
 const review=reviews[index]
 return <><section id="reviews" aria-label="Отзывы покупателей" className="product-content-section product-community"><header><div><span className="product-community__badge">Демо · 3 примера</span><h2>Отзывы покупателей</h2></div><button className="button" type="button" onClick={()=>setMode('review')}>Оставить отзыв</button></header><p className="product-community__note">Иллюстративные примеры, а не подтверждённые отзывы. Сначала новые.</p><div className="product-community__overview">
   <div className="product-community__rating">
     <strong>{(reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length).toLocaleString('ru-RU', {maximumFractionDigits: 1})} <span aria-hidden="true">★</span></strong>
     <p>Средняя оценка · {reviews.length} примера</p>
     {[5, 4, 3, 2, 1].map(value => {
       const count = reviews.filter(item => item.rating === value).length
       return <div className="product-community__rating-row" key={value}>
         <span>{value} ★</span>
         <meter min={0} max={reviews.length} value={count} aria-label={`Оценка ${value} из 5`}/>
         <span>{count}</span>
       </div>
     })}
   </div>
   <div className="product-community__carousel" role="region" aria-roledescription="карусель" aria-label="Примеры отзывов"><article aria-live="polite"><div className="product-community__review-meta"><strong>{review.name}</strong><time dateTime={review.date}>{dateLabel(review.date)}</time></div><span className="product-community__stars" aria-label={`${review.rating} из 5`}>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span><p>{review.text}</p></article><nav aria-label="Переключить отзыв"><button type="button" aria-label="Предыдущий отзыв" disabled={index===0} onClick={()=>setIndex(value=>value-1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button><span>{index+1} / {reviews.length}</span><button type="button" aria-label="Следующий отзыв" disabled={index===reviews.length-1} onClick={()=>setIndex(value=>value+1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg></button></nav></div></div></section><section id="questions" aria-label="Вопросы о товаре" className="product-content-section product-community"><header><div><span className="product-community__badge">Демо · 2 примера</span><h2>Вопросы о товаре</h2></div><button className="button" type="button" onClick={()=>setMode('question')}>Задать вопрос</button></header><p className="product-community__note">Примеры диалогов с магазином. Ответы не подтверждают характеристики товара.</p><div className="product-community__questions">{questions.map(item=><details key={item.date}><summary><span><small>{item.name} · <time dateTime={item.date}>{dateLabel(item.date)}</time></small><strong>{item.question}</strong></span><svg className="product-community__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><div className="product-community__answer"><strong>ГАРАЖ · пример ответа магазина</strong><p>{item.answer}</p></div></details>)}</div></section>{mode&&<CommunityForm mode={mode} onClose={close}/>}</>
}
