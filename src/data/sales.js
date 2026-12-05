const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const products = [['Laptop', 55000], ['Phone', 25000], ['Headphones', 3000], ['Monitor', 12000]]

export const sales = months.flatMap((month, m) =>
  products.map(([product, price], p) => {
    const orders = 20 + ((m * 7 + p * 13) % 30)
    return { month, product, orders, revenue: orders * price }
  })
)