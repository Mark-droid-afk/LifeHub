export const ContactLine = ({ item }) => (
  <>
    <strong>{item.data.name}</strong>{' '}
    <a href={'tel:' + item.data.phone.replace(/[^\d+]/g, '')}>{item.data.phone}</a>
  </>
)
