FROM golang:1.21-alpine AS builder
WORKDIR /app
COPY go.mod ./
COPY main.go .
RUN CGO_ENABLED=0 GOOS=linux go build -mod=mod -o /click-producer main.go

FROM alpine:3.19
RUN apk add --no-cache ca-certificates
COPY --from=builder /click-producer /click-producer
EXPOSE 8080
CMD ["/click-producer"]
