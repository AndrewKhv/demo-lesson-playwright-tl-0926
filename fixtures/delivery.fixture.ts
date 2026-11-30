import { test as base } from '@playwright/test'
import { USERNAME, PASSWORD, BASE_API, loginPath, orderPath } from '../config/env-data'
import { OrderPage } from '../pom/pages/OrderPage'

type Fixtures = {
  testFixture: { result: number }
  OrderCreation: OrderPage
  auth: { jwt: string }
  orderId: string
}

const user = {
  age: 18,
  name: 'peter',
  custom: () => {}
}

user.custom()

export const test = base.extend<Fixtures>({

  auth: async ({ request }, use) => {
    const response = await request.post(`${BASE_API}${loginPath}`, {
      data: {
        username: USERNAME,
        password: PASSWORD,
      },
    })
    const jwt = await response.text()

    await use({ jwt })
  },

  OrderCreation: async ({ context, auth }, use) => {
    await context.addInitScript(
      ({ jwt, lang }) => {
        localStorage.setItem('jwt', jwt)
        localStorage.setItem('i18nextLng', lang)
      },
      { jwt: auth.jwt, lang: 'et' },
    )

    console.log('fixture used')

    const page = await context.newPage()
    const OrderCreation = new OrderPage(page);
    await OrderCreation.goto();

    await use(OrderCreation)
  },

  orderId: async ({ auth, request }, use) => {
    // Order ID fixture: Create an order and expose the orderId
    const response = await request.post(`${BASE_API}${orderPath}`, {
      data: {
        status: 'OPEN',
        customerName: 'David',
        customerPhone: '48523452351231232',
        comment: 'no comment 12312',
      },
      headers: {
        Authorization: `Bearer ${auth.jwt}`,
      },
    })

    const responseData = await response.json()
    const orderId = responseData.id
    console.log('order created with id: ', orderId)
    await use(orderId)
  },
})

export { expect } from '@playwright/test'
