FROM python:3.12-slim
WORKDIR /app
COPY *.html *.css *.js *.json sample.csv server.py LICENSE* ./
COPY runtime ./runtime
COPY bridge ./bridge
COPY .well-known ./.well-known
USER 10001
EXPOSE 8000
CMD ["python","server.py"]
