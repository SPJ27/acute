const index = ({ships}) => {
  return (
    <div>
      {ships.map((ship) => (
        <div key={ship.id}>
          <h2>{ship.name}</h2>
          <p>{ship.description}</p>
        </div>
      ))}
    </div>
  )
}

export default index