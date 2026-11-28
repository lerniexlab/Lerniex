import Dockerode from "dockerode";
import { Container } from "./Container";

export class Docker {
  private readonly docker: Dockerode;

  constructor() {
    this.docker = new Dockerode();
  }

  async createContainer(
    image: string,
    options: Dockerode.ContainerCreateOptions = {},
  ): Promise<Container> {
    const dockerodeContainer = await this.docker.createContainer({
      Image: image,
      ...options,
    });
    return new Container(dockerodeContainer);
  }

  async pullImage(image: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.docker.pull(image, (err: any, stream: any) => {
        if (err) return reject(err);
        this.docker.modem.followProgress(stream, (onFinishedErr: any) => {
          if (onFinishedErr) return reject(onFinishedErr);
          resolve();
        });
      });
    });
  }

  async info(): Promise<Dockerode.DockerVersion> {
    return this.docker.version();
  }

  async ping(): Promise<boolean> {
    try {
      await this.docker.ping();
      return true;
    } catch {
      return false;
    }
  }
}

export const dockerManager = new Docker();
