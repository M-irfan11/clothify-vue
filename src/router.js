import { createRouter, createWebHistory } from 'vue-router'

const appManagedErpPage = { render: () => null }

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('./layouts/PublicLayout.vue'),
      children: [
        {
          path: '',
          name: 'public.home',
          component: () => import('./views/public/HomeView.vue'),
          meta: {
            title: 'Clothify | Apparel Manufacturing',
            description: 'Clothify works with wholesale, corporate, and export buyers on apparel manufacturing requirements.'
          }
        },
        {
          path: 'products',
          name: 'public.products',
          component: () => import('./views/public/ProductsView.vue'),
          meta: {
            title: 'Products | Clothify',
            description: 'Browse the Clothify apparel catalog.'
          }
        },
        {
          path: 'products/:slug',
          name: 'public.product-detail',
          component: () => import('./views/public/ProductDetailsView.vue'),
          meta: {
            title: 'Product Details | Clothify',
            description: 'View apparel product details, available sizes, colors, fabric, and minimum order quantity.'
          }
        },
        {
          path: 'manufacturing-process',
          name: 'public.manufacturing-process',
          component: () => import('./views/public/ManufacturingProcessView.vue'),
          meta: {
            title: 'Manufacturing Process | Clothify',
            description: 'Learn about the Clothify manufacturing process.'
          }
        },
        {
          path: 'about',
          name: 'public.about',
          component: () => import('./views/public/AboutView.vue'),
          meta: {
            title: 'About | Clothify',
            description: 'Learn about Clothify and its apparel manufacturing focus.'
          }
        },
        {
          path: 'contact',
          name: 'public.contact',
          component: () => import('./views/public/ContactView.vue'),
          meta: {
            title: 'Contact | Clothify',
            description: 'Contact Clothify about wholesale, corporate, or export apparel requirements.'
          }
        },
        {
          path: 'quote',
          redirect: { name: 'public.contact', hash: '#quote-request' }
        },
        {
          path: 'finished-goods',
          name: 'erp.finished-goods',
          component: appManagedErpPage,
          meta: {
            title: 'Clothify | Finished Goods',
            description: 'Manage finished-goods receipts.'
          }
        },
        {
          path: 'goods-receipts',
          name: 'erp.goods-receipts',
          component: appManagedErpPage,
          meta: {
            title: 'Clothify | Goods Receipts',
            description: 'Manage goods receipts.'
          }
        },
        {
          path: 'goods-receipts-items',
          name: 'erp.goods-receipts-items',
          component: appManagedErpPage,
          meta: {
            title: 'Clothify | Goods Receipt Items',
            description: 'Manage goods receipt items.'
          }
        },
        {
          path: 'packing-cartons',
          name: 'erp.packing-cartons',
          component: appManagedErpPage,
          meta: {
            title: 'Clothify | Packing Cartons',
            description: 'Manage packing cartons.'
          }
        },
        {
          path: 'packing-carton-items',
          name: 'erp.packing-carton-items',
          component: appManagedErpPage,
          meta: {
            title: 'Clothify | Packing Carton Items',
            description: 'Manage items assigned to packing cartons.'
          }
        },
        {
          path: 'sales-returns',
          name: 'erp.sales-returns',
          component: appManagedErpPage,
          meta: {
            title: 'Clothify | Sales Returns',
            description: 'Manage sales returns.'
          }
        },
        {
          path: 'sales-returns-items',
          name: 'erp.sales-returns-items',
          component: appManagedErpPage,
          meta: {
            title: 'Clothify | Sales Return Items',
            description: 'Manage individual sales return items.'
          }
        },
        {
          path: 'supplier-payments',
          name: 'erp.supplier-payments',
          component: appManagedErpPage,
          meta: {
            title: 'Clothify | Supplier Payments',
            description: 'Manage supplier payments against purchase orders.'
          }
        },
          {
          path: 'customer-payments',
          name: 'erp.customer-payments',
          component: appManagedErpPage,
          meta: {
            title: 'Clothify | Customer Payments',
            description: 'Manage customer payments against sales orders.'
          }
        },
          {
            path: 'pay/:token',
            name: 'public.pay',
            component: () => import('./views/public/PaymentPayView.vue'),
            meta: {
              title: 'Pay Sales Order | Clothify',
              description: 'Complete the SSLCommerz payment for this sales order.'
            }
          },
          {
            path: 'payment/success',
            name: 'public.payment-success',
            component: () => import('./views/public/PaymentSuccessView.vue'),
            meta: {
              title: 'Payment Successful | Clothify',
              description: 'Check the result of the sales-order payment.'
            }
          },
          {
            path: 'payment/failed',
            name: 'public.payment-failed',
            component: () => import('./views/public/PaymentResultView.vue'),
            meta: {
              title: 'Payment Failed | Clothify',
              description: 'The sales-order payment failed.'
            }
          },
          {
            path: 'payment/cancelled',
            name: 'public.payment-cancelled',
            component: () => import('./views/public/PaymentResultView.vue'),
            meta: {
              title: 'Payment Cancelled | Clothify',
              description: 'The sales-order payment was cancelled.'
            }
          },
          {
            path: 'payment/risk',
            name: 'public.payment-risk',
            component: () => import('./views/public/PaymentResultView.vue'),
            meta: {
              title: 'Payment Under Review | Clothify',
              description: 'The sales-order payment is under risk review.'
            }
          },
        {
          path: ':pathMatch(.*)*',
          name: 'public.not-found',
          component: () => import('./views/public/NotFoundView.vue'),
          meta: {
            title: 'Page Not Found | Clothify',
            description: 'The requested Clothify page could not be found.'
          }
        }
      ]
    }
  ],
  scrollBehavior(to) {
    if (to.hash) {
      return {
        el: to.hash,
        behavior: 'smooth'
      }
    }

    return { top: 0 }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title || 'Clothify'

  const description = to.meta.description
  let descriptionMeta = document.querySelector('meta[name="description"]')

  if (!descriptionMeta) {
    descriptionMeta = document.createElement('meta')
    descriptionMeta.setAttribute('name', 'description')
    document.head.appendChild(descriptionMeta)
  }

  descriptionMeta.setAttribute('content', description || '')
})

export default router
