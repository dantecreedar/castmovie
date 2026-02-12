import { Injectable, NotFoundException } from '@nestjs/common';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  DocumentData,
  DocumentSnapshot,
  getDoc,
  getDocs,
  updateDoc,
} from 'firebase/firestore';
import { firestore } from '../firebase/firebase.provider';
import { CreatePublicationDto } from './dto/create-publication.dto';
import { UpdatePublicationDto } from './dto/update-publication.dto';

@Injectable()
export class PublicationsService {
  private readonly collectionName = 'publicaciones';

  async create(createPublicationDto: CreatePublicationDto) {
    const collectionRef = collection(firestore, this.collectionName);
    const timestamp = new Date().toISOString();
    const document = await addDoc(collectionRef, {
      ...createPublicationDto,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    return this.mapSnapshot(await getDoc(document));
  }

  async findAll() {
    const snapshot = await getDocs(collection(firestore, this.collectionName));
    return snapshot.docs.map((docSnapshot) => this.mapSnapshot(docSnapshot));
  }

  async findOne(id: string) {
    const documentRef = doc(firestore, this.collectionName, id);
    const snapshot = await getDoc(documentRef);
    if (!snapshot.exists()) {
      throw new NotFoundException(`Publicación con id ${id} no encontrada`);
    }
    return this.mapSnapshot(snapshot);
  }

  async update(id: string, updatePublicationDto: UpdatePublicationDto) {
    const documentRef = doc(firestore, this.collectionName, id);
    const existing = await getDoc(documentRef);
    if (!existing.exists()) {
      throw new NotFoundException(`Publicación con id ${id} no encontrada`);
    }
    await updateDoc(documentRef, {
      ...updatePublicationDto,
      updatedAt: new Date().toISOString(),
    });
    return this.findOne(id);
  }

  async remove(id: string) {
    const documentRef = doc(firestore, this.collectionName, id);
    const snapshot = await getDoc(documentRef);
    if (!snapshot.exists()) {
      throw new NotFoundException(`Publicación con id ${id} no encontrada`);
    }
    await deleteDoc(documentRef);
    return { id };
  }

  private mapSnapshot(snapshot: DocumentSnapshot<DocumentData>) {
    return {
      id: snapshot.id,
      ...(snapshot.data() ?? {}),
    };
  }
}
