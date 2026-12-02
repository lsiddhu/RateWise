export default function asyncRoute(handler) {
  return function handleAsyncRoute(request, response, next) {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}
