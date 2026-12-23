import { log } from 'console';
import Fastify from 'fastify';

const fastify = Fastify({ logger: false });


import type { FastifyReply, FastifyRequest } from 'fastify';

interface CreateUserBody {
	nickname: string
	name?: string,
	email: string,
	password: string,
}

interface ConnectUserBody {
	login: string,
	password: string,
}

let users: CreateUserBody[] = [];


fastify.get<{ Body: ConnectUserBody }>('/users', async (req, reply) => {
	const { login, password } = req.body;

	users.forEach((user) => {
		if (user.email == login || user.name == login) {
			console.log("user exist " + login)
			if (user.password != password)
				return reply.code(404).send()
			else
				return reply.code(200).send(user)
		}
	})
	return reply.code(404).send()
});


fastify.post<{ Body: CreateUserBody }>('/users', async (req, reply) => {
	const { nickname, name, email, password } = req.body;
	users.push({
		nickname,
		name,
		email,
		password
	});
	console.log(name, email);
	return reply.code(201).send({ name, email });
});

function abc(err: any, address: any) {
	console.log("Listening on " + address)
	if (err) {
		throw err
	}
}

fastify.listen({ port: 4545 }, abc)