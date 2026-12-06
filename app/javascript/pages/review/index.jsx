const index = ({ships, user: {display_name, profile_picture}}) => {
  return (
    <div>
      <div className="w-full text-white flex justify-end items-center px-20 py-3 bg-neutral-800">
              <p>{display_name}</p>

            <img src={profile_picture} alt="Profile" height={30} width={30} className="ml-2 rounded-full " />
  
      </div>
      {ships.map((ship) => (
        <div key={ship.id}>
          <h2 className="text-white">{ship.name}</h2>
          <p>{ship.manual_verification_status}</p>
        </div>
      ))}
    </div>
  )
}

export default index