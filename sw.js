const CACHE_NAME = "gestao-cookies-v4";

const ARQUIVOS = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];

// Instalação e armazenamento dos arquivos
self.addEventListener("install", function(evento) {

    evento.waitUntil(
        caches.open(CACHE_NAME)
            .then(function(cache) {

                return cache.addAll(ARQUIVOS);

            })
            .then(function() {

                console.log("Cache criado com sucesso!");

                return self.skipWaiting();

            })
            .catch(function(erro) {

                console.error("Erro ao criar cache:", erro);

                throw erro;

            })
    );
});

// Ativação e limpeza dos caches antigos
self.addEventListener("activate", function(evento) {

    evento.waitUntil(
        caches.keys().then(function(chaves) {

            return Promise.all(
                chaves.filter(function(chave) {

                    return chave.startsWith("gestao-cookies-") &&
                        chave !== CACHE_NAME;

                }).map(function(chave) {

                    return caches.delete(chave);

                })
            );

        }).then(function() {

            return self.clients.claim();

        })
    );
});

// Funcionamento offline
self.addEventListener("fetch", function(evento) {

    if (
        evento.request.method !== "GET" ||
        new URL(evento.request.url).origin !== self.location.origin
    ) {
        return;
    }

    evento.respondWith(
        caches.match(evento.request)
            .then(function(resposta) {

                if (resposta) {
                    return resposta;
                }

                return fetch(evento.request)
                    .catch(function() {

                        if (evento.request.mode === "navigate") {

                            return caches.match("./index.html");

                        }

                        return Response.error();

                    });

            })
    );
});