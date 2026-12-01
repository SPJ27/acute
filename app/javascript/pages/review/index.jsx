const index = ({ships}) => {
  return (
    <div>
      {ships.map((ship) => (
        <div key={ship.id}>
          <h2 className>{ship.name}</h2>
          <p>{ship.manual_verification_status}</p>
        </div>
      ))}
    </div>
  )
}

export default index