
const fastify = require('fastify')({
	logger: false
})

interface CreateUserBody {
	name: string,
	email: string,
}

const schema = {
	schema: {
		response: {
			200: {
				type: 'object',
				properties: {
					hello: {
						type: 'string'
					}
				}
			}
		}
	}
}


const auth = {
	schema: {
		body: {
			type: 'object',
			required: ['name', 'email'],
			properties: {
				name: { type: 'string' },
				email: { type: 'string', format: 'email' },
			}
		},
		response: {
			201: {
				type: 'object',
				properties: {
					id: { type: 'string' },
					name: { type: 'string' }
				}
			}
		}
	}
}

fastify.get('/', schema, function (req: any, reply: any) {
	reply.send({ hello: 'world' })
})


// function authenticate(req: FastifyRequest, reply: FastifyReply) {
// 	if (req.body) {

// 	}
// }

// fastify.post('/api/v1/users', auth, authenticate)


function abc(err: any, address: any) {
	console.log("Listening on " + address)
	if (err) {
		throw err
	}
}

fastify.listen({ port: 3000 }, abc)